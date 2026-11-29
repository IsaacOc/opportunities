package tests

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"

	"github.com/stretchr/testify/require"

	"github.com/stawi-opportunities/opportunities/apps/ats/service/handlers"
)

// TestBrowserWireShapes drives the Connect JSON API exactly as the Hire web
// app does (POST, snake_case request bodies, dev identity headers) and checks
// the response shapes the app has to read: protojson camelCase keys with
// zero values left out, and Connect error bodies carrying a code.
//
// With HIRE_RECORD_OUT=<file> it also writes every response body to that
// file; ui/e2e/fixtures/hire-recorded.json is produced this way and the
// Hire e2e mock is checked against it.
func (s *ConnectSuite) TestBrowserWireShapes() {
	t := s.T()
	ctx, deps := s.CreateService(t)

	mux, err := handlers.NewConnectMux(ctx, deps.Svc, handlers.ConnectOptions{
		AllowDevHeaders: true,
		Idempotency:     deps.Idempotency,
	})
	require.NoError(t, err)
	srv := httptest.NewServer(mux)
	t.Cleanup(srv.Close)

	recorded := map[string]json.RawMessage{}
	call := func(profile, method string, body any, wantStatus int) map[string]any {
		t.Helper()
		raw, mErr := json.Marshal(body)
		require.NoError(t, mErr)
		req, rErr := http.NewRequestWithContext(t.Context(), http.MethodPost,
			srv.URL+"/ats.v1.AtsService/"+method, bytes.NewReader(raw))
		require.NoError(t, rErr)
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Connect-Protocol-Version", "1")
		req.Header.Set("X-Profile-ID", profile)
		req.Header.Set("X-Tenant-ID", "t1")
		req.Header.Set("X-Partition-ID", "p1")
		res, dErr := srv.Client().Do(req)
		require.NoError(t, dErr)
		defer func() { _ = res.Body.Close() }()
		var buf bytes.Buffer
		_, cErr := buf.ReadFrom(res.Body)
		require.NoError(t, cErr)
		require.Equal(t, wantStatus, res.StatusCode, "%s: %s", method, buf.String())
		key := method
		if wantStatus != http.StatusOK {
			key = method + ":error"
		}
		recorded[key] = json.RawMessage(bytes.Clone(buf.Bytes()))
		out := map[string]any{}
		require.NoError(t, json.Unmarshal(buf.Bytes(), &out), method)
		return out
	}
	obj := func(m map[string]any, k string) map[string]any {
		t.Helper()
		v, ok := m[k].(map[string]any)
		require.True(t, ok, "missing object %q in %v", k, m)
		return v
	}
	first := func(m map[string]any, k string) map[string]any {
		t.Helper()
		v, ok := m[k].([]any)
		require.True(t, ok, "missing list %q in %v", k, m)
		require.NotEmpty(t, v, k)
		o, ok := v[0].(map[string]any)
		require.True(t, ok)
		return o
	}
	camel := func(o map[string]any, keys ...string) {
		t.Helper()
		for _, k := range keys {
			require.Contains(t, o, k)
			if sk := snake(k); sk != k {
				require.NotContains(t, o, sk, "snake_case key on the wire")
			}
		}
	}

	rules := []map[string]any{}
	for wd := 0; wd < 7; wd++ {
		rules = append(rules, map[string]any{"weekday": wd, "start": "00:00", "end": "23:59"})
	}
	call("rec-1", "SetMyAvailability", map[string]any{"timezone": "UTC", "rules": rules}, http.StatusOK)
	avail := obj(call("rec-1", "GetMyAvailability", map[string]any{}, http.StatusOK), "availability")
	camel(avail, "profileId", "timezone", "rules")

	call("rec-1", "GetDashboard", map[string]any{}, http.StatusOK)
	job := obj(call("rec-1", "CreateJob", map[string]any{
		"title": "Wire Role", "description": "Shapes", "location": "Nairobi", "status": "open",
	}, http.StatusOK), "job")
	camel(job, "id", "tenantId", "partitionId", "createdAt")
	require.NotContains(t, job, "opportunityId", "zero values are left out")
	jobID, _ := job["id"].(string)

	call("rec-1", "ListJobs", map[string]any{"status": ""}, http.StatusOK)
	pub := obj(call("rec-1", "PublishJob", map[string]any{"id": jobID}, http.StatusOK), "job")
	camel(pub, "opportunityId", "publishedAt")
	require.Equal(t, "published", pub["visibility"])
	call("rec-1", "UnpublishJob", map[string]any{"id": jobID}, http.StatusOK)

	app := obj(call("rec-1", "CreateApplication", map[string]any{
		"job_id": jobID, "profile_id": "cand-1", "summary": "Strong fit",
	}, http.StatusOK), "application")
	camel(app, "jobId", "profileId")
	appID, _ := app["id"].(string)
	camel(first(call("rec-1", "ListApplications", map[string]any{"job_id": jobID}, http.StatusOK), "applications"),
		"jobId", "profileId")
	call("rec-1", "AdvanceApplication", map[string]any{"id": appID, "to_stage": "screen"}, http.StatusOK)
	call("rec-1", "ListTalent", map[string]any{"job_id": jobID, "limit": 20}, http.StatusOK)

	iv := obj(call("rec-1", "ProposeInterview", map[string]any{
		"application_id": appID, "duration_min": 30, "type": "screen",
	}, http.StatusOK), "interview")
	camel(iv, "applicationId", "durationMin")
	ivID, _ := iv["id"].(string)
	call("rec-1", "ListInterviews", map[string]any{"application_id": appID}, http.StatusOK)

	mine := first(call("cand-1", "ListMyApplications", map[string]any{}, http.StatusOK), "applications")
	camel(mine, "jobTitle")
	slot := first(call("cand-1", "ListInterviewSlots", map[string]any{"interview_id": ivID}, http.StatusOK), "slots")
	booked := obj(call("cand-1", "BookInterview", map[string]any{
		"interview_id": ivID, "start": slot["start"], "end": slot["end"],
	}, http.StatusOK), "interview")
	camel(booked, "slotStart", "slotEnd")
	call("rec-1", "GetInterviewICS", map[string]any{"interview_id": ivID}, http.StatusOK)

	call("rec-1", "CloseJob", map[string]any{"id": jobID}, http.StatusOK)

	// Errors: Connect JSON {code, message}.
	bad := call("rec-1", "CreateJob", map[string]any{"title": ""}, http.StatusBadRequest)
	require.Equal(t, "invalid_argument", bad["code"])
	require.NotEmpty(t, bad["message"])
	missing := call("rec-1", "CloseJob", map[string]any{"id": "no-such-job"}, http.StatusNotFound)
	require.Equal(t, "not_found", missing["code"])

	if out := os.Getenv("HIRE_RECORD_OUT"); out != "" {
		data, mErr := json.MarshalIndent(recorded, "", "  ")
		require.NoError(t, mErr)
		require.NoError(t, os.WriteFile(out, append(data, '\n'), 0o600))
	}
}

// snake turns a camelCase protojson key back into its proto field name.
func snake(k string) string {
	var b strings.Builder
	for _, r := range k {
		if r >= 'A' && r <= 'Z' {
			b.WriteByte('_')
			b.WriteRune(r + ('a' - 'A'))
			continue
		}
		b.WriteRune(r)
	}
	return b.String()
}
