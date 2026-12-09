import {
  AfterViewInit,
  Component,
  HostListener,
  OnDestroy
} from '@angular/core';

interface NavItem {
  id: string;
  label: string;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements AfterViewInit, OnDestroy {
  /*
    DUMMY NAV LABELS
    Rename a label here and the header plus footer stay in sync.
    The id must match the section id in the template.
  */
  readonly nav: NavItem[] = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About Me' },
    { id: 'skills', label: 'Skills' },
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Projects' },
    { id: 'certifications', label: 'Certifications' },
    { id: 'education', label: 'Education' },
    { id: 'contact', label: 'Contact' }
  ];

  menuOpen = false;
  scrolled = false;
  active = 'home';
  theme: 'light' | 'dark' = 'light';
  scrollProgress = 0;
  timelineFill = 0;
  certIndex = 0;
  readonly certDots = [0, 1, 2, 3];
  /*
    CERTIFICATES
    Set image only when a certificate photo exists, for example
    'assets/certificates/google-ai-essentials.png'.
    Leave image null when there is no picture.
  */
  readonly certificates: { title: string; source: string; image: string | null }[] = [
    { title: 'Angular Essential Training', source: 'LinkedIn Learning · 2024', image: null },
    { title: 'Joins in SQL', source: 'Great Learning Academy · 2024', image: null },
    { title: 'Front-End Development: HTML', source: 'Great Learning Academy · 2022', image: null }
  ];
  readonly extraTraining = [
    'Excel for Intermediate Level',
    'WordPress with Docker',
    'Introduction to Python Programming'
  ];
  /*
    ROTATING ROLES
    Add or rename a title here. The line under the name cycles through this list.
  */
  readonly roles = [
    'Software Developer',
    'Full Stack Developer',
    'Frontend Developer',
    'Prompt Engineer'
  ];
  roleIndex = 0;
  rolePrevious = 0;
  expIndex = 0;
  expRolling = false;
  expPaused = false;
  private expHover = false;
  readonly expCount = 3;
  /*
    TECHNICAL SKILLS
    Edit a title or add a chip in the matching list.
  */
  readonly skillGroups: { title: string; icon: string; items: string[] }[] = [
    {
      title: 'Frontend',
      icon: 'frontend',
      items: ['Angular', 'AngularJS', 'TypeScript', 'HTML5', 'CSS3', 'JavaScript', 'Bootstrap']
    },
    {
      title: 'Backend',
      icon: 'backend',
      items: ['C#', '.NET', '.NET Core 8/10', 'ASP.NET Core', 'Web API', 'RESTful APIs', 'Web Forms', 'MVC', 'Python']
    },
    {
      title: 'Databases',
      icon: 'data',
      items: ['Oracle Database', 'SQL Server', 'SQL', 'Stored procedures', 'Functions', 'Triggers', 'Query optimization', 'SQL Server 2008', 'SQL Server 2008 R2', 'SQL Server 2014']
    },
    {
      title: 'DevOps & Tools',
      icon: 'tools',
      items: ['Azure DevOps', 'Git', 'Jira', 'TFS', 'Visual Studio', 'VS Code', 'NuGet', 'Postman']
    },
    {
      title: 'Integration & Services',
      icon: 'integration',
      items: ['.NET Worker services', 'Windows Services', 'REST API integration', 'Background processing', 'Data synchronization', 'Microservices']
    },
    {
      title: 'Core engineering',
      icon: 'core',
      items: ['SOLID principles', 'Object-oriented programming', 'Dependency injection', 'Design patterns', 'Clean code', 'Exception handling', 'Asynchronous programming', 'LINQ', 'Entity Framework Core']
    },
    {
      title: 'AI-assisted development',
      icon: 'ai',
      items: ['Cursor', 'ChatGPT', 'AI-assisted coding', 'Code refactoring', 'Debugging', 'Test generation']
    },
    {
      title: 'Methodologies',
      icon: 'method',
      items: ['Agile / Scrum', 'SDLC', 'Debugging', 'Testing', 'Code optimization', 'System integration', 'Production support', 'CI/CD']
    }
  ];
  /*
    EXPERIENCE START
    Years under the name are counted from 1 April 2019 up to today.
  */
  readonly projects: { id: string; title: string; icon: string; summary: string; details: string[]; tags: string[] }[] = [
    {
      id: 'tpa',
      title: 'TPA Insurance Platform',
      icon: 'heart',
      summary: 'Multi-module healthcare TPA system.',
      details: [
        'Multi-module healthcare TPA system covering policy, claims, provider network, finance and reporting.',
        'Work across Policy, Claims, Provider Network, Finance and Reports modules.',
        'Build C#/.NET Core APIs, Angular features and Oracle database logic.'
      ],
      tags: ['.NET Core', 'Angular', 'Oracle']
    },
    {
      id: 'portal',
      title: 'Provider Portal & Sync Services',
      icon: 'sync',
      summary: 'Eligibility, referrals, pre-approvals and daily sync.',
      details: [
        'Eligibility, referrals, pre-approvals, claim status and payment reports, plus worker services syncing 300–500 referrals a day with email alerts on failures.',
        'Work on the Provider Portal and its API integrations.'
      ],
      tags: ['Worker Services', 'Web API', 'Angular']
    },
    {
      id: 'hrms',
      title: 'HRMS & Attendance',
      icon: 'clock',
      summary: 'Shift-based attendance for clock-ins, overtime and holidays.',
      details: [
        'Shift-based attendance engine handling multiple clock-ins, overtime and holiday rules.',
        'Delivered HRMS, time and attendance and client-specific apps on ASP.NET Core and SQL.',
        'Implemented shift, overtime and holiday attendance logic with database triggers.'
      ],
      tags: ['Web Forms', 'SQL', 'Triggers']
    }
  ];
  private readonly openProjects = new Set<string>();
  private readonly experienceStart = new Date(2019, 3, 1);
  private roleTimer?: number;
  private expTimer?: number;

  private pendingSection: string | null = null;
  private readonly navOffset = 84;

  ngAfterViewInit(): void {
    this.active = 'home';
    this.pendingSection = null;
    this.applyTheme(this.readTheme());
    if (window.location.hash) {
      window.history.replaceState(null, '', '/home');
    }
    window.scrollTo(0, 0);
    this.startMotion();
  }

  ngOnDestroy(): void {
    this.stopMotion();
  }

  get experienceYears(): number {
    const now = new Date();
    let years = now.getFullYear() - this.experienceStart.getFullYear();
    const beforeAnniversary = now.getMonth() < this.experienceStart.getMonth()
      || (now.getMonth() === this.experienceStart.getMonth() && now.getDate() < this.experienceStart.getDate());
    if (beforeAnniversary) {
      years -= 1;
    }
    return Math.max(years, 0);
  }

  get experienceLabel(): string {
    const years = this.experienceYears;
    return `${years} ${years === 1 ? 'year' : 'years'} of experience since April 2019`;
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    this.scrolled = window.scrollY > 10;
    const height = document.documentElement.scrollHeight - window.innerHeight || 1;
    this.scrollProgress = Math.min(1, Math.max(0, window.scrollY / height));
    const timeline = document.getElementById('experience-tl');
    if (timeline) {
      const box = timeline.getBoundingClientRect();
      const amount = (window.innerHeight * 0.6 - box.top) / box.height * 100;
      this.timelineFill = Math.max(0, Math.min(100, amount));
    }
    if (this.pendingSection) {
      const section = document.getElementById(this.pendingSection);
      const top = section ? section.getBoundingClientRect().top : 0;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (section && (atBottom || Math.abs(top - this.navOffset) <= 16)) {
        this.active = this.pendingSection;
        this.pendingSection = null;
      } else {
        this.active = this.pendingSection;
      }
      return;
    }
    this.active = this.sectionInView();
  }

  @HostListener('window:wheel')
  @HostListener('window:touchstart')
  releaseScrollLock(): void {
    this.pendingSection = null;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.menuOpen = false;
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  toggleTheme(): void {
    this.applyTheme(this.theme === 'dark' ? 'light' : 'dark');
  }

  private readTheme(): 'light' | 'dark' {
    const saved = localStorage.getItem('portfolio-theme');
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  private applyTheme(theme: 'light' | 'dark'): void {
    this.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('portfolio-theme', theme);
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  sectionLink(id: string): string {
    return `/home#${id}`;
  }

  goToSection(id: string, event: Event): void {
    event.preventDefault();
    this.closeMenu();
    this.scrollToSection(id, !this.prefersReducedMotion());
  }

  private scrollToSection(id: string, smooth: boolean): void {
    const section = document.getElementById(id);
    if (!section) {
      return;
    }
    this.pendingSection = id;
    this.active = id;
    const top = section.getBoundingClientRect().top + window.scrollY - this.navOffset;
    window.scrollTo({ top: Math.max(top, 0), behavior: smooth ? 'smooth' : 'auto' });
    window.history.replaceState(null, '', `/home#${id}`);
  }

  private sectionInView(): string {
    const marker = this.navOffset + 12;
    let current = this.nav[0].id;
    this.nav.forEach((item) => {
      const section = document.getElementById(item.id);
      if (section && section.getBoundingClientRect().top <= marker) {
        current = item.id;
      }
    });
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    return atBottom ? this.nav[this.nav.length - 1].id : current;
  }

  trackNav(_index: number, item: NavItem): string {
    return item.id;
  }

  nextCert(): void {
    this.certIndex = (this.certIndex + 1) % this.certDots.length;
  }

  prevCert(): void {
    this.certIndex = (this.certIndex - 1 + this.certDots.length) % this.certDots.length;
  }

  goToCert(index: number): void {
    this.certIndex = index;
  }

  onCertKey(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.nextCert();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.prevCert();
    }
  }

  isProjectOpen(id: string): boolean {
    return this.openProjects.has(id);
  }

  toggleProject(id: string): void {
    if (this.openProjects.has(id)) {
      this.openProjects.delete(id);
      return;
    }
    this.openProjects.add(id);
  }

  rollClass(index: number): string {
    const diff = (index - this.expIndex + this.expCount) % this.expCount;
    if (diff === 0) {
      return 'is-front';
    }
    if (diff === 1) {
      return 'is-next';
    }
    return 'is-back';
  }

  nextExp(): void {
    if (this.expRolling) {
      return;
    }
    this.expRolling = true;
    window.setTimeout(() => {
      this.expIndex = (this.expIndex + 1) % this.expCount;
      this.expRolling = false;
    }, 720);
  }

  holdExp(): void {
    this.expHover = true;
    this.clearExpTimer();
  }

  releaseExp(): void {
    this.expHover = false;
    if (!this.expPaused) {
      this.startExpRoll();
    }
  }

  toggleExpPause(): void {
    this.expPaused = !this.expPaused;
    if (this.expPaused || this.expHover) {
      this.clearExpTimer();
      return;
    }
    this.startExpRoll();
  }

  private startMotion(): void {
    if (this.prefersReducedMotion()) {
      return;
    }
    this.roleTimer = window.setInterval(() => {
      this.rolePrevious = this.roleIndex;
      this.roleIndex = (this.roleIndex + 1) % this.roles.length;
    }, 2400);
    this.startExpRoll();
  }

  private startExpRoll(): void {
    if (this.expTimer || this.prefersReducedMotion()) {
      return;
    }
    this.expTimer = window.setInterval(() => this.nextExp(), 3800);
  }

  private clearExpTimer(): void {
    window.clearInterval(this.expTimer);
    this.expTimer = undefined;
  }

  private stopMotion(): void {
    window.clearInterval(this.roleTimer);
    this.clearExpTimer();
  }

  private prefersReducedMotion(): boolean {
    return typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
}
