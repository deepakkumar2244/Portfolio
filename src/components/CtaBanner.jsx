import { Link } from 'react-router-dom';
import Icon from './Icon';

export default function CtaBanner() {
  return (
    <section className="section">
      <div className="container">
        <div className="cta glass reveal">
          <div>
            <span className="eyebrow">Have a platform in mind?</span>
            <h2>Let's build something that scales.</h2>
            <p>Tell me about your product. I usually reply within 24 hours with questions and a rough plan.</p>
          </div>
          <div className="cta-actions">
            <Link to="/contact" className="btn btn-primary">
              Start a conversation <Icon name="arrow-right" size={16} />
            </Link>
            <a href="mailto:kumar041232@gmail.com" className="btn btn-ghost">
              <Icon name="mail" size={16} /> Email me
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
