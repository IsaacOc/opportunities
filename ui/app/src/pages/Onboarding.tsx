import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import { fetchMeCV, submitOnboarding } from '@/api/profile';
import { OFFERED_PLANS, planById, type PlanId } from '@/utils/plans';
import { startCheckoutAndNavigate } from '@/utils/checkout';
import { useI18n } from '@/i18n/I18nProvider';
import {
  fetchOnboardingDraft,
  saveOnboardingDraft,
  type OnboardingChatFields,
  type OnboardingChatMessage,
} from '@/api/candidates';
import {
  PreferenceChat,
  draftToChatFields,
  fieldsToDraft,
  summaryChips,
} from '@/components/preference-chat';
import { filterPlacementMessages } from '@/utils/chatDisplay';
import { evaluateProfileReadiness, mergeCVIntoFields } from '@/utils/profileReadiness';
import { isChatReady } from '@/onboarding/chatHeuristic';
import { safeReplace } from '@/utils/safeNavigate';
import { useUserContext } from '@/hooks/useUserContext';
import { freeTierDashboardEnabled, pathMatchesStageHome } from '@/utils/userStage';
import { QuickProfile } from '@/components/onboarding/QuickProfile';
import { StepProgress } from '@/components/onboarding/StepProgress';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { FREE_TIER } from '@design/brand';
import { WhatsAppInvite } from '@/components/whatsapp/WhatsAppJoin';

type Phase = 'profile' | 'chat' | 'plan';

function errorText(e: unknown, fallback: string): string {
  return e instanceof Error && e.message ? e.message : fallback;
}

// Only Starter is offered (owner decision 2026-11-29), so any ?plan= link, including an old
// ?plan=managed or ?plan=pro, lands on Starter.
function readPlanFromQuery(): PlanId {
  return 'starter';
}

/**
 * Funnel: sign-in → intake chat (auto-advances when ready) → compact paywall.
 * On the paywall, tapping a plan only selects it; checkout starts from the
 * explicit "Continue to payment" button. "Skip for now" goes to the dashboard
 * when the free tier is on (site-params freeTierDashboard), else to search.
 */
export default function Onboarding() {
  const { t } = useI18n();
  const { state, hasSession, ready, login } = useAuth();
  const wasAuthenticated = useRef(hasSession);
  const userCtx = useUserContext({ loadProfile: true });
  const freeTier = freeTierDashboardEnabled();

  // Canonical stage owns the island: entitled users never stay on paywall.
  useEffect(() => {
    if (!hasSession || userCtx.resolving || userCtx.stage === 'loading') return;
    if (userCtx.onboardingAllowed) return;
    if (pathMatchesStageHome(window.location.pathname, userCtx.homePath)) return;
    safeReplace(userCtx.homePath);
  }, [hasSession, userCtx.resolving, userCtx.stage, userCtx.onboardingAllowed, userCtx.homePath]);

  useEffect(() => {
    if (hasSession) {
      wasAuthenticated.current = true;
      return;
    }
    if (!ready || state !== 'unauthenticated') return;
    if (wasAuthenticated.current) {
      window.location.replace('/');
    }
  }, [hasSession, ready, state]);

  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  async function onSignIn() {
    if (loginBusy) return;
    setLoginError(null);
    setLoginBusy(true);
    try {
      await login();
    } catch {
      setLoginError('Could not start sign-in. Try again in a moment.');
      setLoginBusy(false);
    }
  }

  // Stage drives default phase: paywall vs intake (single source of truth).
  const [phase, setPhase] = useState<Phase>('profile');
  const [fields, setFields] = useState<OnboardingChatFields>({});
  const [messages, setMessages] = useState<OnboardingChatMessage[]>([]);
  const [plan, setPlan] = useState<PlanId>(readPlanFromQuery);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [cvOnFile, setCvOnFile] = useState(false);
  const wizardStepRef = useRef<1 | 2 | 3>(1);
  const [chatSession, setChatSession] = useState(0);
  /** Prevent double auto-advance chat → plan. */
  const advancedToPlanRef = useRef(false);
  /** User explicitly chose "Edit in chat" from the paywall — do not snap back. */
  const userForcedChatRef = useRef(false);

  // Once stage is known, paywall users land on plan unless they asked to edit chat.
  useEffect(() => {
    if (userCtx.resolving || userCtx.stage === 'loading' || !draftLoaded) return;
    if (userCtx.stage !== 'onboarding_paywall') return;
    if (userForcedChatRef.current) return;
    if (phase === 'plan') return;
    advancedToPlanRef.current = true;
    setPhase('plan');
  }, [userCtx.stage, userCtx.resolving, phase, draftLoaded]);

  function bumpWizardStep(min: 1 | 2 | 3): 1 | 2 | 3 {
    const next = (wizardStepRef.current > min ? wizardStepRef.current : min) as 1 | 2 | 3;
    wizardStepRef.current = next;
    return next;
  }

  // Resume draft: skip chat when profile already complete or wizard past chat.
  useEffect(() => {
    if (!hasSession || draftLoaded) return;
    let cancelled = false;
    (async () => {
      let draft: Awaited<ReturnType<typeof fetchOnboardingDraft>>;
      let cv: Awaited<ReturnType<typeof fetchMeCV>>;
      try {
        [draft, cv] = await Promise.all([fetchOnboardingDraft(), fetchMeCV()]);
      } catch (e) {
        if (cancelled) return;
        // Start fresh rather than spin forever, but say why the answers are gone.
        setLoadError(
          `We couldn't load your saved answers (${errorText(e, 'network error')}). You can start again below.`
        );
        setDraftLoaded(true);
        return;
      }
      if (cancelled) return;

      let f = draftToChatFields(draft.fields);
      let msgs = filterPlacementMessages(draft.messages ?? []);
      f = mergeCVIntoFields(f, cv);

      if (cv?.present) {
        setCvOnFile(true);
      }

      const readiness = evaluateProfileReadiness(cv, draft.fields);
      const step = (draft.step === 2 || draft.step === 3 ? draft.step : 1) as 1 | 2 | 3;
      wizardStepRef.current = step;

      const skipChat =
        step >= 2 || readiness.ready || (Boolean(cv?.placement_ready) && isChatReady(f));

      if (skipChat) {
        if (msgs.length === 0) {
          msgs = [
            {
              role: 'assistant',
              content: 'Your profile is ready. Choose a plan below to start matching.',
            },
          ];
        }
        advancedToPlanRef.current = true;
        setPhase('plan');
        bumpWizardStep(2);
      }

      setFields(f);
      setMessages(msgs);
      // Restore only a plan that is still offered; an old draft with Managed lands on Starter.
      const draftPlan = draft.fields.plan;
      if (OFFERED_PLANS.some((p) => p.id === draftPlan)) {
        setPlan(draftPlan as PlanId);
      }
      setDraftLoaded(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [hasSession, draftLoaded]);

  const goToPlan = useCallback(
    async (f: OnboardingChatFields, msgs: OnboardingChatMessage[]) => {
      setFields(f);
      setMessages(msgs);
      if (phase === 'plan') return;
      userForcedChatRef.current = false;
      advancedToPlanRef.current = true;
      setPhase('plan');
      const step = bumpWizardStep(2);
      try {
        await saveOnboardingDraft(step, fieldsToDraft(f, plan), msgs);
      } catch (e) {
        // Autosave only: the profile submit on the next step carries the same answers.
        console.warn('[onboarding] draft autosave failed', e);
      }
    },
    [phase, plan]
  );

  function openChat() {
    userForcedChatRef.current = true;
    advancedToPlanRef.current = false;
    setChatSession((n) => n + 1);
    setPhase('chat');
  }

  const chips = useMemo(() => summaryChips(fields), [fields]);

  function profilePayload(selected: PlanId) {
    const opportunityCountries = fields.preferred_countries?.length
      ? fields.preferred_countries
      : fields.country
        ? [fields.country]
        : [];
    return {
      target_job_title: fields.target_job_title?.trim() || '',
      experience_level: fields.experience_level?.trim() || '',
      job_search_status: fields.job_search_status ?? 'actively_looking',
      salary_min: fields.salary_min ?? undefined,
      salary_max: fields.salary_max ?? fields.salary_min ?? undefined,
      currency: fields.currency ?? 'USD',
      wants_ats_report: true,
      preferred_regions: fields.preferred_regions ?? [],
      preferred_timezones: fields.preferred_timezones ?? [],
      preferred_languages: fields.preferred_languages ?? [],
      job_types: fields.job_types ?? [],
      country: opportunityCountries[0] ?? fields.country ?? '',
      plan: selected,
      agree_terms: true as const,
    };
  }

  /** Selecting a plan only selects it; payment starts from the confirm button. */
  function selectPlan(selected: PlanId) {
    if (submitting) return;
    setPlan(selected);
    setSubmitError(null);
  }

  /**
   * Saves the onboarding draft and the matching profile. The draft is an
   * autosave (the profile submit carries the same answers), so its failure
   * is logged, not fatal; a failed profile submit stops the flow and is shown.
   */
  async function persistProfile(step: 1 | 2 | 3, selected: PlanId) {
    try {
      await saveOnboardingDraft(step, fieldsToDraft(fields, selected), messages);
    } catch (e) {
      console.warn('[onboarding] draft autosave failed', e);
    }
    try {
      await submitOnboarding(profilePayload(selected));
    } catch (e) {
      throw new Error(`We couldn't save your profile (${errorText(e, 'network error')}).`);
    }
  }

  /** Explicit confirm: save the profile, then open hosted checkout for the selected plan. */
  async function confirmPayment() {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await persistProfile(bumpWizardStep(3), plan);
      try {
        await startCheckoutAndNavigate({ plan_id: plan });
      } catch (e) {
        throw new Error(
          `We couldn't start checkout (${errorText(e, 'network error')}). You have not been charged.`
        );
      }
    } catch (e) {
      setSubmitError(errorText(e, t('error.somethingWrong')));
      setSubmitting(false);
    }
  }

  /**
   * Exit without paying. With the free tier on, the dashboard (free shortlist)
   * is the destination; with the hard paywall, public job search.
   */
  async function skipForNow() {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await persistProfile(bumpWizardStep(2), plan);
      window.location.assign(freeTier ? '/dashboard/' : '/search/');
    } catch (e) {
      setSubmitError(errorText(e, t('error.somethingWrong')));
      setSubmitting(false);
    }
  }

  /** Keep answers but exit onboarding — no subscription, back to browsing jobs
   *  (not "/", which sends signed-in users to their stage home). */
  async function saveAndExit() {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await persistProfile(bumpWizardStep(2), plan);
      window.location.assign('/jobs/');
    } catch (e) {
      setSubmitError(errorText(e, t('error.somethingWrong')));
      setSubmitting(false);
    }
  }

  if (!ready) {
    return (
      <div className="container-narrow flex min-h-[40vh] items-center justify-center" role="status">
        <Spinner size={28} />
        <span className="sr-only">Loading</span>
      </div>
    );
  }

  if (!hasSession) {
    return (
      <div className="container-narrow py-16 sm:py-24">
        <div className="well mx-auto max-w-md text-center">
          <h1 className="text-3xl">Create your free profile</h1>
          <p className="mt-3 text-secondary">
            Sign in, tell us the job you want, and get a shortlist that fits. It takes about a
            minute.
          </p>
          <Button className="mt-6" size="lg" loading={loginBusy} onClick={() => void onSignIn()}>
            {loginBusy ? 'Signing in…' : 'Sign in to start'}
          </Button>
          {loginError && (
            <p className="field-error" role="alert">
              {loginError}
            </p>
          )}
          <p className="mt-5 text-sm">
            <a href="/jobs/" className="link">
              Browse jobs instead
            </a>
          </p>
        </div>
      </div>
    );
  }

  const loadErrorNote = loadError && (
    <p className="callout-danger" role="alert">
      {loadError}
    </p>
  );

  if (phase === 'profile') {
    return (
      <div className="container-narrow py-8 sm:py-14" data-user-stage={userCtx.stage}>
        <div className="mx-auto flex max-w-xl flex-col gap-6">
          {loadErrorNote}
          <StepProgress step={1} total={2} label="The job you want" />
          <header>
            <h1 className="text-4xl">
              <span className="tone-light">Let&apos;s find</span> your next job.
            </h1>
            <p className="lead mt-3">Three quick answers. You can change them any time.</p>
          </header>
          {draftLoaded ? (
            <QuickProfile
              initial={fields}
              cvOnFile={cvOnFile}
              onContinue={(f, uploaded) => {
                if (uploaded) setCvOnFile(true);
                void goToPlan(f, messages);
              }}
              onPreferChat={openChat}
            />
          ) : (
            <div className="flex items-center gap-3 text-secondary" role="status">
              <Spinner size={18} /> Loading your answers…
            </div>
          )}
        </div>
      </div>
    );
  }

  if (phase === 'chat') {
    return (
      <div
        className="flex min-h-[min(100dvh,40rem)] flex-col bg-surface-muted"
        data-user-stage={userCtx.stage}
      >
        <div className="mx-auto w-full max-w-2xl space-y-3 px-gutter pt-6">
          {loadErrorNote}
          <StepProgress step={1} total={2} label="The job you want" />
          <header className="flex flex-wrap items-end justify-between gap-2">
            <h1 className="text-2xl">Tell us what you want next</h1>
            <button type="button" className="link text-sm" onClick={() => setPhase('profile')}>
              Use the quick form instead
            </button>
          </header>
        </div>
        {draftLoaded ? (
          <PreferenceChat
            key={chatSession}
            mode="intake"
            initialFields={fields}
            initialMessages={messages}
            plan={plan}
            cvOnFile={cvOnFile}
            showCompleteAction
            completeLabel="Continue"
            className="flex min-h-0 flex-1 flex-col"
            onFieldsChange={(f, meta) => {
              setFields(f);
              setMessages(meta.messages);
              const step = bumpWizardStep(meta.ready ? 2 : 1);
              void saveOnboardingDraft(step, fieldsToDraft(f, plan), meta.messages).catch((e) =>
                console.warn('[onboarding] draft autosave failed', e)
              );
              // Parent-level advance: survives chat remounts and missed autoComplete.
              if (meta.ready) {
                void goToPlan(f, meta.messages);
              }
            }}
            onComplete={(f, meta) => void goToPlan(f, meta?.messages ?? messages)}
          />
        ) : (
          <div
            className="flex flex-1 items-center justify-center gap-3 text-secondary"
            role="status"
          >
            <Spinner size={18} /> Loading your answers…
          </div>
        )}
      </div>
    );
  }

  // ── Step 2: choose free or a plan, then confirm ─────────────────────────
  const selectedPlan = planById(plan);
  return (
    <div className="container-narrow py-8 sm:py-14" data-user-stage={userCtx.stage}>
      <div className="mx-auto flex max-w-xl flex-col gap-6">
        {loadErrorNote}
        <StepProgress step={2} total={2} label="How you get matches" />
        <header>
          <h1 className="text-4xl">
            <span className="tone-light">Your profile</span> is ready.
          </h1>
          <p className="lead mt-3">
            {freeTier
              ? `Start free with your top ${FREE_TIER.visibleMatches} matches, or pick a plan to see every match.`
              : 'Pick a plan to start matching.'}
          </p>
        </header>

        {chips.length > 0 && (
          <div className="well flex flex-col gap-3 py-4">
            <ul className="flex flex-wrap gap-2" aria-label="Your answers">
              {chips.map((c) => (
                <li key={c.key} className="tag max-w-full bg-surface">
                  <span className="font-normal text-secondary">{c.label}</span>
                  <span className="truncate">{c.value}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                // Stay on the form: without this the paywall stage snaps back to plans.
                userForcedChatRef.current = true;
                setPhase('profile');
              }}
              className="link self-start text-sm"
            >
              Change answers
            </button>
          </div>
        )}

        <div className="flex flex-col gap-3" role="radiogroup" aria-label="Choose a plan">
          {OFFERED_PLANS.map((p) => {
            const selected = plan === p.id;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={selected}
                data-plan={p.id}
                disabled={submitting}
                onClick={() => selectPlan(p.id)}
                className={`flex w-full items-start gap-4 rounded-xl border-[1.5px] p-4 text-left transition-colors disabled:cursor-not-allowed sm:p-5 ${
                  selected
                    ? 'border-brand bg-brand-soft'
                    : 'border-muted bg-surface hover:border-muted-strong'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                    selected ? 'border-brand' : 'border-muted-strong'
                  }`}
                >
                  {selected && <span className="h-3 w-3 rounded-full bg-brand" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="text-lg font-bold text-main">{p.name}</span>
                    <span className="shrink-0 text-right font-bold text-main">
                      US${p.price}
                      <span className="block text-xs font-medium text-secondary">
                        one-month pass
                      </span>
                    </span>
                  </span>
                  <span className="mt-1 block text-sm text-secondary">{p.tagline}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3">
          <Button
            size="lg"
            block
            onClick={() => void confirmPayment()}
            disabled={submitting}
            loading={submitting}
            data-testid="confirm-payment"
          >
            {submitting
              ? 'Opening checkout…'
              : `Continue to payment: ${selectedPlan.name}, US$${selectedPlan.price}`}
          </Button>
          {submitError && (
            <p className="callout-danger" role="alert">
              {submitError}
            </p>
          )}
          <p className="text-center text-sm text-secondary">
            One month of access, no automatic renewal. You are only charged after you confirm on the
            payment page. Card or mobile money.{' '}
            <a href="/terms/" className="link">
              Terms
            </a>{' '}
            ·{' '}
            <a href="/privacy/" className="link">
              Privacy
            </a>
          </p>
        </div>

        <div className="flex flex-col items-center gap-2 border-t border-muted pt-6 text-center">
          <Button
            variant="secondary"
            block
            disabled={submitting}
            onClick={() => void skipForNow()}
            data-testid="start-free"
          >
            {freeTier ? 'Skip for now: start with the free shortlist' : 'Skip for now: browse jobs'}
          </Button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => void saveAndExit()}
            className="link mt-1 text-sm"
          >
            Save my answers and exit
          </button>
        </div>

        {/* Optional next step, whatever they choose above. */}
        <div className="border-t border-muted pt-6">
          <WhatsAppInvite
            placement="onboarding"
            text="Optional: join our WhatsApp group for new-job updates and quick help."
          />
        </div>
      </div>
    </div>
  );
}
