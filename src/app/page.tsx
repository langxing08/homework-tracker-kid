import Link from 'next/link';
import { SiteHeader } from '@/components/site-header';
import { PricingSwitcher } from '@/components/pricing-switcher';
import { GUIDES } from '@/lib/guides';

const benefits = [
  ['Create a clear weekly plan', 'Add school homework and learning tasks with a subject, description, due date, and points.'],
  ['Keep progress visible', 'See completed, incomplete, and overdue work from the parent dashboard.'],
  ['Give kids a simple next step', 'Kids open their parent-controlled space on an iPad, view their tasks, and check off work as they finish.'],
  ['Connect effort with rewards', 'Set parent-controlled rewards and use points to make progress visible and motivating.'],
];
const features = [
  ['Weekly task view', 'Organize current, past, and upcoming schoolwork in a weekly view. Copy a week forward when the next week needs a head start.'],
  ['Parent dashboard', 'Check each child’s completed, incomplete, and overdue tasks from a parent-focused dashboard.'],
  ['Schoolwork, not chores', 'Designed for homework and parent-assigned learning tasks—not brushing teeth, cleaning rooms, or general household responsibilities.'],
  ['Parent-controlled child space', 'Create the child entry from the parent workspace. Kids can view and complete assigned tasks, but they cannot register independently, edit tasks, change points, or delete data.'],
  ['Points and rewards', 'Award points through completed tasks and parent-controlled progress activities. Create rewards and manage redemptions from the parent side.'],
  ['Works in the browser', 'Use the parent experience on a phone or computer. Kids can use the simplified experience in an iPad browser. No native app download is required.'],
];
const faqs = [
  ['Who is Homework Tracker for?', 'Homework Tracker is for parents and guardians who want a simple way to organize schoolwork, track progress, and manage parent-set rewards for children.'],
  ['Can my child create an account?', 'No. A parent or guardian creates the parent workspace and the child’s limited access. Children cannot register independently or manage billing.'],
  ['What can parents manage?', 'Parents can create and manage children, homework and class tasks, due dates, subjects, points, rewards, subscription settings, and workspace data.'],
  ['What can children do?', 'Children can enter the parent-controlled child space, view assigned tasks, check off completed work, and view progress and points. They cannot edit tasks, change points, manage billing, or delete data.'],
  ['Does it work without a mobile app?', 'Yes. Homework Tracker is a browser-based website. Parents can use it on a phone or computer, and children can use the simplified experience in an iPad browser.'],
  ['Does it manage chores or daily routines?', 'No. The MVP is focused on school homework and parent-assigned learning tasks. It is not a chore tracker or daily habit app.'],
  ['Does the free trial automatically charge me?', 'No. The 7-day free trial does not automatically charge you. You must actively choose and purchase a paid plan.'],
];
const ORIGIN = 'https://homework-kid.online';
// Structured data (SEO/GEO): single source of truth is the faqs array above.
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'Homework Tracker',
      url: ORIGIN,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web browser',
      description: 'Homework tracker for parents: plan weekly schoolwork, track each child\u2019s progress, and connect completed tasks with parent-set rewards.',
      offers: [
        { '@type': 'Offer', name: 'Free trial', price: '0', priceCurrency: 'USD', description: '7-day free trial, no automatic charge' },
        { '@type': 'Offer', name: 'Basic', price: '9.90', priceCurrency: 'USD', description: 'Up to 2 children, per month' },
        { '@type': 'Offer', name: 'Plus', price: '19.90', priceCurrency: 'USD', description: 'Up to 5 children, per month' },
      ],
    },
    {
      '@type': 'Organization',
      name: 'Homework Tracker',
      url: ORIGIN,
      email: 'support@homework-kid.online',
      logo: `${ORIGIN}/icon.png`,
    },
    {
      '@type': 'FAQPage',
      mainEntity: faqs.map(([q, a]) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    },
    {
      '@type': 'WebSite',
      name: 'Homework Tracker',
      url: ORIGIN,
      inLanguage: 'en',
    },
  ],
};
function StructuredData() { return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />; }
function Preview() { return <div className="hero-shot" role="img" aria-label="Preview of the parent Progress page: today's tasks, weekly streak, and a week calendar"><div className="hero-shot-bar" aria-hidden="true"><span className="dot r"/><span className="dot y"/><span className="dot g"/><span className="hero-shot-url">homework-kid.online/app/progress</span></div><img src="/hero/progress-demo.webp" alt="" width={1530} height={1584} decoding="async"/></div> }function Footer() { return <footer className="footer"><div className="container footer-grid"><div><div className="brand">Homework Tracker</div><p><small>Homework Tracker helps parents organize schoolwork, track progress, and manage parent-set rewards in one parent workspace.</small></p></div><div className="footer-links"><a href="mailto:support@homework-kid.online">Support</a><Link href="/guides">Guides</Link><Link href="/tools">Free tools</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/refunds">Refunds</Link><Link href="/cookies">Cookies</Link></div></div></footer> }
export default function Home() { return <><a className="skip" href="#main">Skip to content</a><StructuredData/><SiteHeader/><main id="main"><section className="hero"><div className="container hero-grid"><div><div className="eyebrow">Stop asking &ldquo;is your homework done?&rdquo;</div><h1>See the whole week&rsquo;s homework progress at a glance.</h1><p className="hero-copy">Homework Tracker shows you what&rsquo;s done, what&rsquo;s due, and what needs attention today. Kids earn points and streaks for completed work &mdash; you stay the parent, not the homework police.</p><div className="hero-actions"><a className="btn btn-primary" href="/api/auth/google/login?redirectTo=%2Fapp%2Fprogress">Start your 7-day free trial</a><a className="btn btn-outline" href="#how">See how it works</a></div><p className="trust">Remind with one tap. Reward with a star. Set the week once &mdash; recurring tasks carry over automatically.</p></div><Preview/></div></section><section className="section section-alt" id="pricing"><div className="container"><div className="section-heading"><div className="kicker">Pricing</div><h2>Choose the plan that fits your family.</h2><p>Plans renew automatically after purchase. The checkout page shows the amount, billing period, next billing date, applicable taxes, and cancellation method before confirmation.</p></div><PricingSwitcher /><p className="price-note">Prices exclude applicable taxes; taxes are shown at checkout. The 7-day free trial does not automatically charge you. Paid plans renew automatically after active purchase. Refund eligibility follows the Refund Policy: refunds go back to your original payment method within 5 business days.</p></div></section><section className="section"><div className="container"><div className="section-heading"><div className="kicker">A calmer weekly view</div><h2>Homework is harder to manage when the plan is scattered.</h2><p>Assignments live in messages, notebooks, school portals, and memory. Parents end up repeating reminders, while kids are left wondering what still needs to be done.</p><p>Homework Tracker gives the parent workspace one simple weekly view for schoolwork and parent-assigned learning tasks.</p></div><div className="problem-grid">{benefits.slice(0,3).map(([title,text])=><div key={title}><h3>{title}</h3><p>{text}</p></div>)}</div></div></section><section className="section section-alt"><div className="container"><div className="section-heading"><div className="kicker">The everyday difference</div><h2>Plan the week once. See progress without chasing updates.</h2></div><div className="problem-grid">{benefits.map(([title,text])=><div key={title}><h3>{title}</h3><p>{text}</p></div>)}</div></div></section><section className="section" id="how"><div className="container"><div className="section-heading narrow"><div className="kicker">How it works</div><h2>A simple system for the school week.</h2></div><div className="steps">{[['01','Sign in and set up your parent workspace','Sign in with Google. The system creates your parent workspace and a default child profile automatically.'],['02','Add the week’s work','Create homework and class tasks, then add dates, subjects, notes, and points.'],['03','Let progress speak for itself','Kids use the limited parent-created entry to view and complete tasks. Parents can check the week and send a star.'],['04','Use points for parent-set rewards','Parents define available rewards and manage point redemption from the parent side.']].map(([num,title,text])=><div className="step" key={num}><div className="step-num">{num}</div><h3>{title}</h3><p>{text}</p></div>)}</div></div></section><section className="section section-alt" id="features"><div className="container"><div className="section-heading"><div className="kicker">Built for clarity</div><h2>Everything you need for a clearer homework week.</h2></div><div className="features">{features.map(([title,text])=><div className="feature" key={title}><h3>{title}</h3><p>{text}</p></div>)}</div></div></section><section className="section"><div className="container privacy-grid"><div className="section-heading"><div className="kicker">Parent control and privacy boundary</div><h2>Designed around parent control.</h2><p>Homework Tracker is built for parents and guardians. The parent creates the workspace, controls the tasks and rewards, manages the subscription, and can delete the workspace or child data.</p><p>Children use only the limited space created by the parent. They cannot create independent accounts or manage billing.</p></div><div className="privacy-card"><ul className="privacy-list"><li>Parent account required</li><li>Parent-created child access</li><li>Children cannot create independent accounts</li><li>No child email account required</li><li>Do not enter sensitive information about a child into task notes</li></ul></div></div></section><section className="section section-alt" id="faq"><div className="container"><div className="section-heading centered narrow"><div className="kicker">FAQ</div><h2>Questions parents ask first.</h2></div><div className="faq">{faqs.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></div></section><section className="section" id="guides"><div className="container"><div className="section-heading"><div className="kicker">Free parent guides</div><h2>Homework help, written for parents.</h2><p>Step-by-step guides on tracking homework, reward charts, routines, and motivation &mdash; no signup required to read. Need something you can print right now? Try the free <a href="/tools/reward-chart-generator">reward chart generator</a> or the <a href="/tools/homework-contract-generator">homework contract generator</a>. Want something both sides sign? The <Link href="/guides/homework-contract">what is a homework contract</Link> guide explains the concept and how to draft one with your child, and the <Link href="/guides/homework-contract-template">homework contract template</Link> guide covers every clause. Prefer a head start? Make an <Link href="/tools/reward-chart-generator">online reward chart</Link> from a ready-made template &mdash; free and printable. Tracking assignments rather than rewards? Build a printable weekly chart with the free <Link href="/tools/homework-chart-generator">homework chart generator</Link>. If the evenings have turned into outright refusal, the <Link href="/guides/child-refuses-to-do-homework">child refuses to do homework</Link> guide has scripts for tonight.</p></div><div className="problem-grid">{GUIDES.map(g=><div key={g.slug}><h3><Link href={`/guides/${g.slug}`}>{g.h1}</Link></h3><p>{g.description}</p></div>)}</div><p style={{marginTop:24}}><Link className="btn btn-outline" href="/guides">Browse all guides</Link></p></div></section><section className="section cta"><div className="container"><h2>Give the week a clearer plan.</h2><p>Create a parent-controlled homework space, organize schoolwork, and make progress easier to see.</p><a className="btn" style={{background:'#fff',color:'var(--hearth-primary)'}} href="/api/auth/google/login?redirectTo=%2Fapp%2Fprogress">Start your 7-day free trial</a><p style={{fontSize:13,marginTop:18}}>The free trial does not automatically charge you. Paid plans renew automatically after you choose a plan and confirm checkout.</p></div></section></main><Footer/></> }
