import { Card } from './Card';
import { FurStage } from './FurStage';
import { Sky } from './Sky';

const OPEN_TO = [
  ['Open source', 'Working on something and think I could help? I would love to hear about it.'],
  ['Freelance', 'Web and mobile work, mostly TypeScript, React and React Native.'],
  ['Talking shop', 'Architecture, new frameworks, and how you like to build.'],
  ['Code review', 'If you want a second pair of eyes on your code, send it over.'],
  ['Mentoring', 'Happy to help newer developers find their path.'],
];

// The ids match the headings in contacts.mdx, so search results land in the right place.
export function ContactPage() {
  return (
    <FurStage>
      <Sky face=">_>" star coat="navy" title="Say hello">
        <p id="preferred-contact-method">
          Email is quickest. <span id="response-time">I answer within one to two business days.</span>
        </p>
      </Sky>
      <div id="platforms" className="kit-perches kit-featured">
        <Card href="mailto:hello@ctey.dev" name="Email" line="hello@ctey.dev" face="•w•" joy="^w^" coat="gold" />
        <Card href="https://cal.com/chintey" name="Book a call" line="cal.com/chintey" face="^_^" joy="^w^" coat="pink" />
        <Card href="https://github.com/chinteyley" name="GitHub" line="@chinteyley" face="=^_^=" joy="=•w•=" coat="navy" />
        <Card href="https://x.com/kimteyley" name="X" line="@kimteyley" face="x_x" joy="•_•" coat="blue" />
        <Card href="https://www.linkedin.com/in/chinteyley" name="LinkedIn" line="in/chinteyley" face="•_•" joy="^_^" coat="navy" />
      </div>
      <section id="what-i-am-open-to" className="kit-open" aria-labelledby="open-to">
        <h2 id="open-to">What I am open to</h2>
        <dl>
          {OPEN_TO.map(([what, why]) => (
            <div key={what}>
              <dt>{what}</dt>
              <dd>{why}</dd>
            </div>
          ))}
        </dl>
      </section>
    </FurStage>
  );
}
