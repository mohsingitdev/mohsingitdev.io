import React, { useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { LINKS, WORK } from './content';
import { bookingLinkProps } from './booking';
import { HIRE_ROLES, findRole, matchRoles, cleanCompany, type RoleId } from './hire';
import { countEvent } from './analytics';
import { submitLeadInquiry } from '../utils/visitorTelemetry';

const params = () => new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search);

// Sends the CV request to Mohsin's inbox. Used while no CV file is public for the role.
const CvRequest: React.FC<{ roleLabel: string; company: string; jobPost: string }> = ({ roleLabel, company, jobPost }) => {
  const [f, setF] = useState({ name: '', email: '', company });
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((v) => ({ ...v, [k]: e.target.value }));

  useEffect(() => setF((v) => ({ ...v, company: v.company || company })), [company]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('sending');
    const res = await submitLeadInquiry({
      name: f.name,
      email: f.email,
      organization: f.company,
      roleType: roleLabel,
      inquiryType: 'cv_request',
      notes: jobPost ? `Job post (first 1,500 characters):\n${jobPost.slice(0, 1500)}` : 'No job post pasted.',
      consentGiven: true,
    });
    setState(res.success ? 'sent' : 'failed');
    if (res.success) countEvent(`hire-cv-request/${roleLabel}`);
  };

  if (state === 'sent') {
    return (
      <p className="v3-hire-done">
        Thanks. I&rsquo;ll email the {roleLabel} CV to {f.email} within one working day, from mohsin.i.qureshi@hotmail.com.
      </p>
    );
  }

  const mail = `${LINKS.email}?subject=${encodeURIComponent(`CV request: ${roleLabel}${f.company ? ` · ${f.company}` : ''}`)}`;
  return (
    <form className="v3-hire-form" onSubmit={submit}>
      <div className="v3-form-grid">
        <label>Name<input required value={f.name} onChange={set('name')} autoComplete="name" /></label>
        <label>Work email<input required type="email" value={f.email} onChange={set('email')} autoComplete="email" /></label>
        <label className="v3-span-2">Company<input value={f.company} onChange={set('company')} autoComplete="organization" /></label>
      </div>
      <div className="v3-cta-row">
        <button type="submit" className="v3-btn v3-btn-primary" disabled={state === 'sending'}>
          {state === 'sending' ? 'Sending…' : 'Email me this CV'}
        </button>
        {state === 'failed'
          ? <span className="v3-small">That didn&rsquo;t go through. <a className="v3-link" href={mail}>Email me instead</a>.</span>
          : <span className="v3-small v3-mute">Your details go only to my inbox.</span>}
      </div>
    </form>
  );
};

export const Hire: React.FC = () => {
  const initial = useMemo(() => {
    const p = params();
    return { role: findRole(p.get('role'))?.id ?? 'fde', company: cleanCompany(p.get('c')) };
  }, []);
  const [roleId, setRoleId] = useState<RoleId>(initial.role);
  const [jobPost, setJobPost] = useState('');
  const [hits, setHits] = useState<string[] | null>(null);
  const role = findRole(roleId)!;
  const work = role.work.map((id) => WORK.find((w) => w.id === id)).filter(Boolean) as typeof WORK;

  // One event per visit that says which application link was opened.
  useEffect(() => {
    countEvent(`hire-visit/${initial.company || 'direct'}/${initial.role}`, initial.company || undefined);
  }, [initial]);

  const match = () => {
    const [best] = matchRoles(jobPost);
    if (!best || best.hits.length === 0) { setHits([]); return; }
    setRoleId(best.role.id);
    setHits(best.hits);
    countEvent(`hire-match/${best.role.id}`);
  };

  const download = () => countEvent(`hire-download/${role.id}`);
  const cvHref = role.cvFile ? `${import.meta.env.BASE_URL}${role.cvFile}` : '';

  return (
    <MotionConfig reducedMotion="user">
      <div className="v3">
        <section className="v3-page-head">
          <div className="v3-wrap">
            <p className="v3-eyebrow v3-mono">For hiring teams</p>
            <h1 className="v3-h1 v3-page-title">
              {initial.company ? <>Hello, {initial.company} team. Here&rsquo;s the CV for <em>this role</em>.</> : <>The CV that fits <em>your role</em>.</>}
            </h1>
            <p className="v3-lead">
              Pick the role, or paste the job post. You get the version of my CV written for that work and two
              delivery examples that match it.
            </p>
          </div>
        </section>

        <section className="v3-hire">
          <div className="v3-wrap v3-hire-grid">
            <div className="v3-glass v3-hire-pick">
              <p className="v3-mono v3-hire-k">Role</p>
              <div className="v3-hire-roles" role="radiogroup" aria-label="Role">
                {HIRE_ROLES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    role="radio"
                    aria-checked={r.id === roleId}
                    className="v3-hire-role"
                    onClick={() => { setRoleId(r.id); setHits(null); }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <label className="v3-hire-jd">
                <span className="v3-mono v3-hire-k">Or paste the job post</span>
                <textarea rows={7} value={jobPost} onChange={(e) => setJobPost(e.target.value)}
                  placeholder="Paste the description. Nothing is sent until you request the CV." />
              </label>
              <button type="button" className="v3-btn v3-btn-ghost" onClick={match} disabled={!jobPost.trim()}>
                Match my CV to this post
              </button>
              {hits && (
                <p className="v3-small v3-mute" aria-live="polite">
                  {hits.length
                    ? <>Closest fit: {role.label}. Matched on {hits.slice(0, 6).join(', ')}.</>
                    : <>No clear match on keywords. Pick the closest role above.</>}
                </p>
              )}
            </div>

            <div className="v3-glass v3-hire-out">
              <p className="v3-mono v3-hire-k">{role.title}</p>
              <p className="v3-hire-sum">{role.summary}</p>

              <div className="v3-hire-work">
                {work.map((w) => (
                  <article key={w.id}>
                    <p className="v3-mono v3-hire-k">{w.sector} · {w.via}</p>
                    <h3 className="v3-h3">{w.title}</h3>
                    <p className="v3-small v3-mute">{w.problem}</p>
                    <p className="v3-small">{w.built}</p>
                    <p className="v3-small"><strong>{w.results[0].value}</strong> {w.results[0].label.toLowerCase()}</p>
                    {w.repo && <a className="v3-link v3-small" href={w.repo} target="_blank" rel="noopener noreferrer">Code on GitHub</a>}
                  </article>
                ))}
              </div>

              <div className="v3-hire-cv">
                {cvHref ? (
                  <div className="v3-cta-row">
                    <a className="v3-btn v3-btn-primary v3-btn-lg" href={cvHref} download onClick={download}>Download the {role.label} CV</a>
                    <a className="v3-btn v3-btn-ghost v3-btn-lg" {...bookingLinkProps}>Book a 15-minute call</a>
                  </div>
                ) : (
                  <>
                    <p className="v3-mono v3-hire-k">Get the {role.label} CV</p>
                    <CvRequest roleLabel={role.label} company={initial.company} jobPost={jobPost} />
                    <p className="v3-small v3-mute">
                      Or <a className="v3-link" {...bookingLinkProps}>book a 15-minute call</a>, or message me on{' '}
                      <a className="v3-link" href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>.
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
};
