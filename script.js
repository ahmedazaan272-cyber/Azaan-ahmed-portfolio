const { useState } = React;

const navigation = [
    ['Home', 'home'],
    ['About', 'about'],
    ['Skills', 'skills'],
    ['Services', 'services'],
    ['Contact', 'contact']
];

const stats = [
    { value: '24/7', label: 'Creative Support' }
];

const services = [
    { icon: 'fa-solid fa-code', title: 'Web Development', text: 'Modern, high-performance websites built with clean code and polished, reliable functionality.' },
    { icon: 'fa-solid fa-palette', title: 'UI/UX Design', text: 'Thoughtful interfaces and intuitive user journeys designed to feel premium and easy to use.' },
    { icon: 'fa-solid fa-cart-shopping', title: 'E-commerce Development', text: 'Conversion-focused online stores with seamless shopping experiences and scalable structure.' },
    { icon: 'fa-solid fa-server', title: 'Backend Development', text: 'Secure and scalable backend solutions using Node.js and .NET for real-world applications.' },
    { icon: 'fa-solid fa-mobile-screen-button', title: 'Responsive Web Design', text: 'Fluid, mobile-first layouts that deliver a consistent experience across every screen size.' },
    { icon: 'fa-solid fa-cloud-arrow-up', title: 'Website Deployment', text: 'Professional setup and deployment with Git, GitHub, and Vercel for a smooth launch.' }
];

const skills = [
    {
        category: 'Frontend Development',
        icon: 'fa-solid fa-window-maximize',
        items: [
            { name: 'HTML5', icon: 'fa-brands fa-html5' },
            { name: 'CSS3', icon: 'fa-brands fa-css3-alt' },
            { name: 'JavaScript', icon: 'fa-brands fa-js' },
            { name: 'React.js', icon: 'fa-brands fa-react' },
            { name: 'Bootstrap', icon: 'fa-brands fa-bootstrap' },
            { name: 'Tailwind CSS', icon: 'fa-solid fa-wind' }
        ]
    },
    {
        category: 'Backend Development',
        icon: 'fa-solid fa-server',
        items: [
            { name: 'Node.js', icon: 'fa-brands fa-node-js' },
            { name: '.NET', icon: 'fa-solid fa-microsoft' },
            { name: 'C#', icon: 'fa-solid fa-code' }
        ]
    },
    {
        category: 'Tools & Version Control',
        icon: 'fa-solid fa-toolbox',
        items: [
            { name: 'Git', icon: 'fa-brands fa-git-alt' },
            { name: 'GitHub', icon: 'fa-brands fa-github' },
            { name: 'Vercel', icon: 'fa-solid fa-cloud-arrow-up' }
        ]
    },
    {
        category: 'Currently Exploring',
        icon: 'fa-solid fa-compass',
        items: [
            { name: 'Full-Stack Development', icon: 'fa-solid fa-layer-group' },
            { name: 'Modern Web Technologies', icon: 'fa-solid fa-bolt' }
        ]
    }
];

const process = [
    'Discovery and strategy',
    'Visual design and UX',
    'Responsive development',
    'Testing and launch'
];

const aboutCards = [
    { icon: 'fa-solid fa-code', label: 'Currently Learning', value: 'Node.js & .NET' },
    { icon: 'fa-solid fa-layer-group', label: 'Main Focus', value: 'Full-Stack Development' },
    { icon: 'fa-solid fa-rocket', label: 'My Goal', value: 'Building Real-World Projects' },
    { icon: 'fa-solid fa-arrows-spin', label: 'My Mindset', value: 'Learn, Build, Improve' }
];

const developerJourney = [
    { step: '01', title: 'Started with HTML & CSS', text: 'Built a strong foundation in structure, layouts, and responsive design.' },
    { step: '02', title: 'Learned JavaScript & React', text: 'Built a strong understanding of interactions, components, and modern frontend development.' },
    { step: '03', title: 'Exploring Backend Development', text: 'Now learning Node.js, .NET, and server-side technologies for full-stack development.' }
];

function scrollToSection(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function Navbar({ menuOpen, setMenuOpen }) {
    const handleLinkClick = () => setMenuOpen(false);

    return (
        <nav className="navbar">
            <div className="nav-container">
                <div className="nav-logo">
                    <a href="#home">A.A</a>
                </div>

                <button
                    type="button"
                    className={`hamburger ${menuOpen ? 'active' : ''}`}
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation menu"
                    aria-expanded={menuOpen}
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </button>

                <ul className={`nav-menu ${menuOpen ? 'active' : ''}`}>
                    {navigation.map(([label, id]) => (
                        <li className="nav-item" key={id}>
                            <a href={`#${id}`} className="nav-link" onClick={handleLinkClick}>{label}</a>
                        </li>
                    ))}
                </ul>

                <button type="button" className="nav-btn" onClick={() => scrollToSection('contact')}>Let&apos;s Talk</button>
            </div>
        </nav>
    );
}

function Hero() {
    return (
        <section id="home" className="hero-section">
            <div className="hero-container">
                <div className="hero-content">
                    <span className="eyebrow">
                        <span className="dot"></span>
                        Available for freelance work
                    </span>

                    <h1>Hello, I&apos;m Azaan Ahmed.</h1>
                    <p className="subtitle">Frontend Developer &amp; Web Designer</p>
                    <p className="description">
                        I build refined, responsive digital experiences that balance modern design with user-focused functionality.
                    </p>

                    <div className="hero-meta">
                        <span>Creative development</span>
                        <span>UI systems</span>
                        <span>Conversion-focused design</span>
                    </div>

                    <div className="action-buttons">
                        <button type="button" className="btn btn-hire" onClick={() => scrollToSection('contact')}>Hire Me</button>
                        <button type="button" className="btn btn-contact" onClick={() => scrollToSection('about')}>About Me</button>
                    </div>
                </div>

                <div className="hero-visual" aria-label="Azaan Ahmed profile portrait">
                    <div className="profile-card">
                        <img src="img.jpg" alt="Azaan Ahmed" />
                    </div>
                </div>
            </div>
        </section>
    );
}

function About() {
    return (
        <section id="about" className="content-section about-section">
            <div className="section-heading">
                <span className="section-kicker">About</span>
                <h2>I&apos;m Azaan Ahmed, a frontend developer growing into full-stack development.</h2>
            </div>

            <div className="about-layout">
                <div className="about-intro">
                    <div className="about-copy">
                        <p>
                            I enjoy turning ideas into clean, responsive, and visually engaging web experiences. I have learned JavaScript and React, and I enjoy using them to build structured, interactive interfaces.
                        </p>
                        <p>
                            I&apos;m now expanding from frontend development into backend technologies so I can build complete, real-world web applications.
                        </p>
                    </div>

                    <div className="journey-summary glass-card">
                        <span className="journey-label">My Journey</span>
                        <p>
                            I began with HTML and CSS, learned JavaScript and React, and am now exploring backend development with technologies such as Node.js and .NET.
                        </p>
                    </div>
                </div>

                <div className="about-cards">
                    {aboutCards.map((card) => (
                        <article className="about-card glass-card" key={card.label}>
                            <div className="about-card-icon">
                                <i className={card.icon}></i>
                            </div>
                            <div>
                                <span>{card.label}</span>
                                <h3>{card.value}</h3>
                            </div>
                        </article>
                    ))}
                </div>
            </div>

            <div className="developer-timeline-wrap">
                <div className="developer-timeline-heading">
                    <span>My Developer Journey</span>
                </div>
                <div className="developer-timeline">
                    {developerJourney.map((item) => (
                        <article className="timeline-stage" key={item.step}>
                            <div className="timeline-stage-marker">
                                <span>{item.step}</span>
                            </div>
                            <div className="timeline-stage-content">
                                <h3>{item.title}</h3>
                                <p>{item.text}</p>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

function Services() {
    return (
        <section id="services" className="content-section">
            <div className="section-heading">
                <span className="section-kicker">Services</span>
                <h2>What I can help you build.</h2>
            </div>

            <div className="services-grid">
                {services.map((service) => (
                    <div className="service-card glass-card" key={service.title}>
                        <div className="icon-wrap">
                            <i className={service.icon}></i>
                        </div>
                        <h3>{service.title}</h3>
                        <p>{service.text}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}

function Skills() {
    return (
        <section id="skills" className="content-section skills-section">
            <div className="section-heading">
                <span className="section-kicker">Technology & Skills</span>
                <h2>My development toolkit.</h2>
            </div>

            <div className="skills-grid">
                {skills.map((group) => (
                    <div className="skill-group glass-card" key={group.category}>
                        <h3>
                            <i className={group.icon}></i>
                            {group.category}
                        </h3>
                        <div className="skill-list">
                            {group.items.map((skill) => (
                                <span key={skill.name} className="skill-tag">
                                    <i className={skill.icon}></i>
                                    {skill.name}
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

function Contact() {
    return (
        <section id="contact" className="content-section contact-section">
            <div className="section-heading">
                <span className="section-kicker">Contact</span>
                <h2>Let&apos;s build something great.</h2>
            </div>

            <div className="contact-shell glass-card">
                <div className="contact-copy">
                    <span className="contact-kicker">Have a project in mind?</span>
                    <p>
                        Share your idea, question, or project details. I&apos;ll receive your message directly in my email.
                    </p>
                    <div className="contact-details">
                        <a href="mailto:ahmedazaan272@gmail.com">
                            <i className="fa-solid fa-envelope"></i>
                            <span>ahmedazaan272@gmail.com</span>
                        </a>
                    </div>
                    <div className="contact-points">
                        {process.map((step) => (
                            <span key={step}><i className="fa-solid fa-check"></i>{step}</span>
                        ))}
                    </div>
                </div>

                <form className="contact-form" action="https://formsubmit.co/ahmedazaan272@gmail.com" method="POST">
                    <input type="hidden" name="_subject" value="New portfolio message" />
                    <input type="hidden" name="_template" value="table" />
                    <input type="hidden" name="_captcha" value="false" />
                    <input type="text" name="_honey" className="honeypot" tabIndex="-1" autoComplete="off" />

                    <div className="form-group">
                        <label htmlFor="contact-name">Your Name</label>
                        <input id="contact-name" type="text" name="name" placeholder="Enter your name" required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="contact-email">Email Address</label>
                        <input id="contact-email" type="email" name="_replyto" placeholder="Enter your email" required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="contact-message">Your Message</label>
                        <textarea id="contact-message" name="message" placeholder="Tell me about your project" rows="5" required></textarea>
                    </div>
                    <button type="submit" className="btn btn-submit">
                        <span>Send Message</span>
                        <i className="fa-solid fa-arrow-right"></i>
                    </button>
                </form>
            </div>
        </section>
    );
}

function Footer() {
    const year = new Date().getFullYear();

    return (
        <footer className="footer">
            <div className="footer-container footer-links-only">
                <div className="footer-actions">
                    <div className="social-icons">
                        <a className="social-icon social-instagram" href="https://www.instagram.com/itx_azaan_10/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                            <i className="fab fa-instagram"></i>
                        </a>
                        <a className="social-icon social-facebook" href="https://www.facebook.com/reel/680324700873001" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                            <i className="fab fa-facebook-f"></i>
                        </a>
                        <a className="social-icon social-linkedin" href="https://www.linkedin.com/in/azaan-ahmed-846913348/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                            <i className="fab fa-linkedin-in"></i>
                        </a>
                    </div>
                    <button
                        type="button"
                        className="footer-top"
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        aria-label="Back to top"
                    >
                        <i className="fa-solid fa-arrow-up"></i>
                    </button>
                </div>

                <p className="footer-copyright">&copy; {year} Azaan Ahmed. All rights reserved.</p>
            </div>
        </footer>
    );
}

function App() {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <>
            <Navbar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
            <main>
                <Hero />
                <About />
                <Skills />
                <Services />
                <Contact />
            </main>
            <Footer />
        </>
    );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);

