// --- GLOBAL APP LOGIC ---

document.addEventListener('DOMContentLoaded', () => {
    // 1. MOBILE MENU NAVIGATION
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    mobileToggle.addEventListener('click', () => {
        navMenu.classList.toggle('open');
        const icon = mobileToggle.querySelector('i');
        if (navMenu.classList.contains('open')) {
            icon.className = 'fa-solid fa-xmark';
        } else {
            icon.className = 'fa-solid fa-bars';
        }
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('open');
            mobileToggle.querySelector('i').className = 'fa-solid fa-bars';
            
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });

    // Scroll Spying to highlight active link
    const sections = document.querySelectorAll('section');
    window.addEventListener('scroll', () => {
        let current = '';
        const scrollPosition = window.pageYOffset + 120;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });

        // Header glass height toggle on scroll
        const header = document.getElementById('header');
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // 2. LIGHT / DARK THEME TOGGLE
    const themeToggle = document.getElementById('theme-toggle');
    const rootHtml = document.documentElement;

    // Check saved theme or use system default
    const savedTheme = localStorage.getItem('theme') || 'dark';
    rootHtml.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    themeToggle.addEventListener('click', () => {
        const currentTheme = rootHtml.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        rootHtml.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
        showToast(`Switched to ${newTheme} mode!`, 'info');
    });

    function updateThemeIcon(theme) {
        const icon = themeToggle.querySelector('i');
        if (theme === 'dark') {
            icon.className = 'fa-solid fa-sun';
        } else {
            icon.className = 'fa-solid fa-moon';
        }
    }

    // 3. TYPEWRITER EFFECT IN HERO
    const typewriterElement = document.getElementById('typewriter-text');
    const professions = [
        "AI Enthusiast",
        "Backend Developer",
        "Data Pipeline Engineer",
        "Workflow Automation Builder"
    ];
    let professionIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function handleTypewriter() {
        const currentText = professions[professionIndex];
        
        if (isDeleting) {
            typewriterElement.textContent = currentText.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 50; // delete faster
        } else {
            typewriterElement.textContent = currentText.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 100;
        }

        if (!isDeleting && charIndex === currentText.length) {
            isDeleting = true;
            typingSpeed = 1500; // pause before delete
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            professionIndex = (professionIndex + 1) % professions.length;
            typingSpeed = 300; // pause before starting next word
        }

        setTimeout(handleTypewriter, typingSpeed);
    }
    
    setTimeout(handleTypewriter, 1000);

    // 4. INTERACTIVE CLI TERMINAL
    const terminalScreen = document.getElementById('terminal-screen');
    const terminalInput = document.getElementById('terminal-text-input');
    const terminalReset = document.getElementById('terminal-reset');
    const suggestions = document.querySelectorAll('.suggest-btn');

    const terminalCommands = {
        help: `Available commands:
  - about     : Summary of Lucky's engineering philosophy
  - skills    : Bulleted list of programming skills & stack
  - education : Details about degree, university & grades
  - projects  : Deep-dive into the Microtrend Detection Engine
  - contact   : Email, Phone, and professional links
  - clear     : Clears the terminal screen`,
        
        about: `Lucky Surana is a Computer Science B.Tech student specializing in AI, Backend, & Automation.
He likes engineering resilient systems, parsing streaming datasets, and automating manual business workflows.`,
        
        skills: `Technical Skills:
  - Languages  : Python, SQL
  - AI & GenAI : Prompt Engineering, AI Agents, RAG, Gemini API, REST APIs
  - Backend    : Node.js, Express.js, React.js
  - Databases  : MongoDB, MySQL
  - Cloud      : AWS (EC2, S3, IAM, Lambda, CloudWatch)
  - Streaming  : Apache Kafka, Spark Structured Streaming
  - Networks   : OSI Model, TCP/IP, IP Subnetting, Routing & Firewalls`,
        
        education: `Education:
  - B.Tech in Computer Science Engineering (2023 - 2027)
    Parul University, Vadodara, Gujarat | CGPA: 7.16
  - Higher Secondary Certificate (12th) (2022 - 2023)
    Somila International School, Rajasthan | Percentage: 62%`,
        
        projects: `Featured Project: Microtrend Detection Engine
  - Stack   : React.js, Node.js, MongoDB, Kafka, Spark Streaming, AWS
  - Role    : Engineered Kafka stream ingest topics, coupled with Spark window logic to filter out noise, storing results in MongoDB for React charts display. Hosted entire deployment on AWS EC2 & S3.`,
        
        contact: `Contact Details:
  - Email    : luckysuranasahada@gmail.com
  - Phone    : +91-9001316399
  - LinkedIn : linkedin.com/in/lucky-surana-6405292ab
  - GitHub   : github.com/luckysurana2005
  - LeetCode : leetcode.com/u/luckysurana2005/`
    };

    terminalInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const rawCmd = terminalInput.value;
            const cleanCmd = rawCmd.trim().toLowerCase();
            
            if (cleanCmd !== '') {
                executeTerminalCommand(cleanCmd);
            }
            terminalInput.value = '';
        }
    });

    suggestions.forEach(btn => {
        btn.addEventListener('click', () => {
            const cmd = btn.getAttribute('data-cmd');
            executeTerminalCommand(cmd);
        });
    });

    terminalReset.addEventListener('click', () => {
        terminalScreen.innerHTML = `
            <div class="terminal-line text-mute">Terminal history reset. Type 'help' to see commands.</div>
        `;
        showToast("Terminal logs cleared", "info");
    });

    function executeTerminalCommand(cmd) {
        // Echo input command
        const inputLine = document.createElement('div');
        inputLine.className = 'terminal-line';
        inputLine.innerHTML = `
            <span class="terminal-prompt">lucky@surana-cli:~$</span>
            <span class="terminal-input">${cmd}</span>
        `;
        terminalScreen.appendChild(inputLine);

        // Process output command
        const outputLine = document.createElement('div');
        if (cmd === 'clear') {
            terminalScreen.innerHTML = '';
            return;
        } else if (terminalCommands[cmd]) {
            outputLine.className = 'terminal-output';
            outputLine.textContent = terminalCommands[cmd];
        } else {
            outputLine.className = 'terminal-output text-mute';
            outputLine.textContent = `Command '${cmd}' not recognized. Type 'help' to review listings.`;
        }
        
        terminalScreen.appendChild(outputLine);
        
        // Auto scroll
        terminalScreen.scrollTop = terminalScreen.scrollHeight;
    }

    // 5. SKILLS FILTERING
    const filterButtons = document.querySelectorAll('.filter-btn');
    const skillCards = document.querySelectorAll('.skill-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterVal = btn.getAttribute('data-filter');

            skillCards.forEach(card => {
                const cardCat = card.getAttribute('data-category');
                
                if (filterVal === 'all' || cardCat === filterVal) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });

    // 6. DYNAMIC AI TWIN CHATBOT SIMULATION
    const chatMessages = document.getElementById('chat-messages-box');
    const chatInput = document.getElementById('chat-user-input');
    const chatSendBtn = document.getElementById('chat-send-btn');
    const chatChips = document.querySelectorAll('.chat-chip');

    // Preset FAQ database about Lucky
    const chatQA = {
        hiring: `Lucky is a solid candidate for engineering roles because:
1. **Real-Time Data Hands-on**: He's built functional Kafka + Spark pipelines.
2. **Cloud Capable**: Knows EC2, S3, IAM, CloudWatch, and auto-scaling setups.
3. **AI Native**: Skilled in agent prompt structures, REST integrations, and Gemini API scripts.
4. **Academically Grounded**: CGPA 7.16 in B.Tech CSE, strong networking and OOPs foundations.`,
        
        project: `The **Microtrend Detection Engine** is Lucky's core project. 
- It uses **Apache Kafka** to ingest real-time signal streams.
- **Spark Structured Streaming** parses this window data, removes background noise, and runs filtering checks.
- Results are saved to **MongoDB** and queried via a **React.js** dashboard.
- The platform was deployed and tested on **AWS (EC2 & S3)** using secure IAM role policies.`,
        
        aws: `Lucky's AWS competencies include:
- **Compute**: Running and hosting instances on EC2, serverless functions in Lambda.
- **Storage**: Setting up structured folders in S3.
- **Identity & Access**: Setting up least-privilege IAM policies.
- **Monitoring**: Creating alerts and looking up telemetry via CloudWatch.
- **Cloud Concepts**: Scalability, High Availability, Load Balancers, and Auto Scaling rules.`,
        
        certs: `Lucky has completed multiple virtual analytics programs:
1. **GenAI Powered Data Analytics (Tata)**: Focused on data cleanup workflows and prompt formatting.
2. **Data Science (British Airways)**: Customer prediction modeling, reviews sentiment mining.
3. **Data Analytics (Deloitte)**: Business charts design, database architecture mapping.`,

        general: `I can answer queries regarding Lucky's:
- **Projects** (Microtrend Detection Engine)
- **Skills** (Python, SQL, Node, React, AWS, Networks)
- **Education** (B.Tech CSE at Parul University, 7.16 CGPA)
- **Certifications** (Tata, British Airways, Deloitte via Forage)`
    };

    chatSendBtn.addEventListener('click', () => {
        handleUserChatMessage();
    });

    chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            handleUserChatMessage();
        }
    });

    chatChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const question = chip.getAttribute('data-question');
            chatInput.value = question;
            handleUserChatMessage();
        });
    });

    function handleUserChatMessage() {
        const query = chatInput.value.trim();
        if (query === '') return;

        // Display user message bubble
        appendChatMessage(query, 'user');
        chatInput.value = '';

        // Display typing indicator
        const typingIndicator = showTypingIndicator();

        // Simulated processing lag (600ms - 1s)
        setTimeout(() => {
            typingIndicator.remove();
            
            const reply = formulateBotReply(query);
            appendChatMessage(reply, 'bot');
            
            // Auto scroll chatbox
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 800);
    }

    function appendChatMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender}-msg`;
        
        // Convert linebreaks to HTML tags for nice formatting
        const formattedText = text.replace(/\n/g, '<br>');
        
        msgDiv.innerHTML = `
            <div class="message-bubble">${formattedText}</div>
            <span class="message-time">Just Now</span>
        `;
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function showTypingIndicator() {
        const indicatorDiv = document.createElement('div');
        indicatorDiv.className = 'message bot-msg typing-container';
        indicatorDiv.innerHTML = `
            <div class="message-bubble typing-bubble">
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
                <span class="typing-dot"></span>
            </div>
        `;
        chatMessages.appendChild(indicatorDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        return indicatorDiv;
    }

    function formulateBotReply(input) {
        const q = input.toLowerCase();

        if (q.includes('why') || q.includes('hire') || q.includes('candidate') || q.includes('fit')) {
            return chatQA.hiring;
        } else if (q.includes('project') || q.includes('microtrend') || q.includes('engine') || q.includes('trend')) {
            return chatQA.project;
        } else if (q.includes('aws') || q.includes('cloud') || q.includes('infrastructure')) {
            return chatQA.aws;
        } else if (q.includes('certifications') || q.includes('certification') || q.includes('forage') || q.includes('deloitte') || q.includes('tata')) {
            return chatQA.certs;
        } else if (q.includes('python') || q.includes('sql') || q.includes('language')) {
            return `Lucky uses Python for scripting, scraping, data transformations, and AI agent frameworks. He also writes complex SQL queries for relational data normalization.`;
        } else if (q.includes('gpa') || q.includes('cgpa') || q.includes('grades') || q.includes('college') || q.includes('university') || q.includes('education')) {
            return `Lucky studies B.Tech Computer Science Engineering at Parul University (Aug 2023 – May 2027). He maintains a solid CGPA of 7.16. He did his 12th at Somila International School, scoring 62%.`;
        } else if (q.includes('contact') || q.includes('phone') || q.includes('email') || q.includes('reach')) {
            return `You can reach Lucky Surana directly via:
- Email: luckysuranasahada@gmail.com
- Mobile: +91-9001316399
- LinkedIn: linkedin.com/in/lucky-surana-6405292ab`;
        } else if (q.includes('sports') || q.includes('hockey') || q.includes('achievement') || q.includes('orator') || q.includes('extra')) {
            return `Outside technical development, Lucky is highly active:
- Selected for District Level Hockey Tournament.
- Winner of the Prolific Orator Award at TILS Education.`;
        } else {
            return `I'm not fully sure about that detail. However, here's what I do know:
` + chatQA.general;
        }
    }

    // 7. TOAST NOTIFICATION UTILITY
    const toastContainer = document.getElementById('toast-container');

    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const icon = type === 'success' ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-info';
        
        toast.innerHTML = `
            <i class="${icon}"></i>
            <span>${message}</span>
        `;
        toastContainer.appendChild(toast);

        // Animate in
        setTimeout(() => {
            toast.classList.add('show');
        }, 50);

        // Animate out and remove
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 3000);
    }

    // 8. CONTACT FORM HANDLER
    const contactForm = document.getElementById('contact-form');
    
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Get values
        const name = document.getElementById('form-name').value;
        const email = document.getElementById('form-email').value;
        const subject = document.getElementById('form-subject').value;
        const message = document.getElementById('form-message').value;

        // Since this is a static site client submission mock:
        console.log("Contact form payload:", { name, email, subject, message });

        // Visual submit indication
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const submitText = submitBtn.querySelector('.submit-text');
        const submitIcon = submitBtn.querySelector('.submit-icon');

        submitText.textContent = "Sending...";
        submitIcon.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
        submitBtn.disabled = true;

        setTimeout(() => {
            showToast(`Thank you, ${name}! Your message has been sent successfully.`, 'success');
            contactForm.reset();
            
            submitText.textContent = "Send Message";
            submitIcon.innerHTML = '<i class="fa-solid fa-paper-plane"></i>';
            submitBtn.disabled = false;
        }, 1200);
    });

    // 9. SCROLL REVEAL ANIMATIONS (INTERSECTION OBSERVER)
    const revealOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target); // only reveal once
            }
        });
    }, revealOptions);

    // Apply fade/slide transition hooks in stylesheet
    const elementsToReveal = [
        '.section-header',
        '.about-grid',
        '.skill-card',
        '.additional-knowledge-grid',
        '.featured-project-container',
        '.cert-item',
        '.achieve-card',
        '.chatbot-wrapper',
        '.contact-grid'
    ];

    elementsToReveal.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
            el.classList.add('reveal-init');
            revealObserver.observe(el);
        });
    });

    // Inject CSS for scroll reveal dynamically to keep style.css clean or just let Javascript handle it
    const revealStyle = document.createElement('style');
    revealStyle.textContent = `
        .reveal-init {
            opacity: 0;
            transform: translateY(20px);
            transition: opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .revealed {
            opacity: 1;
            transform: translateY(0);
        }
    `;
    document.head.appendChild(revealStyle);
});
