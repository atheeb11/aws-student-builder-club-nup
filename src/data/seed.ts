import { ClubDataState } from "@/types/club";

export const DEFAULT_CLUB_DATA: ClubDataState = {
  metrics: [
    {
      id: "m-members",
      key: "members",
      label: { en: "Active Members", id: "Anggota Aktif" },
      value: 0,
      suffix: "+",
      verified: false,
    },
    {
      id: "m-workshops",
      key: "workshops",
      label: { en: "Technical Workshops", id: "Lokakarya Teknis" },
      value: 0,
      verified: false,
    },
    {
      id: "m-events",
      key: "events",
      label: { en: "Community Events", id: "Acara Komunitas" },
      value: 0,
      verified: false,
    },
    {
      id: "m-projects",
      key: "projects",
      label: { en: "Completed Projects", id: "Proyek Selesai" },
      value: 0,
      verified: false,
    },
    {
      id: "m-achievements",
      key: "achievements",
      label: { en: "Learning Achievements", id: "Pencapaian Belajar" },
      value: 0,
      verified: false,
    },
  ],
  programs: [
    {
      id: "prog-fundamentals",
      slug: "aws-cloud-fundamentals",
      title: {
        en: "AWS Cloud Fundamentals",
        id: "Dasar-Dasar AWS Cloud",
      },
      shortDescription: {
        en: "Master core AWS global infrastructure, IAM security, compute, storage, and networking foundations.",
        id: "Kuasai infrastruktur global AWS, keamanan IAM, komputasi, penyimpanan, dan fondasi jaringan.",
      },
      fullDescription: {
        en: "Designed for students taking their first step into cloud computing. You will learn how AWS Regions and Availability Zones operate, configure secure IAM policies, launch EC2 compute instances, store assets on Amazon S3, and prepare for AWS Certified Cloud Practitioner.",
        id: "Dirancang untuk mahasiswa yang baru memulai perjalanan komputasi awan. Anda akan mempelajari cara kerja Region dan Availability Zone AWS, mengatur kebijakan IAM yang aman, menjalankan EC2, menyimpan data di Amazon S3, serta persiapan AWS Certified Cloud Practitioner.",
      },
      difficulty: "Beginner",
      accentColor: "#FF9900",
      serviceTag: "EC2 • S3 • IAM • VPC",
      awsServices: ["Amazon EC2", "Amazon S3", "AWS IAM", "Amazon VPC", "AWS Billing"],
      outcomes: {
        en: [
          "Deploy and secure a static and dynamic web host on AWS",
          "Understand shared responsibility and least-privilege IAM",
          "Build readiness for the AWS Cloud Practitioner exam",
        ],
        id: [
          "Men-deploy dan mengamankan aplikasi web statis maupun dinamis di AWS",
          "Memahami model tanggung jawab bersama dan prinsip least-privilege IAM",
          "Membangun kesiapan menuju sertifikasi AWS Cloud Practitioner",
        ],
      },
      duration: { en: "4-Week Guided Track", id: "Jalur Terpandu 4 Minggu" },
    },
    {
      id: "prog-aiml",
      slug: "artificial-intelligence-and-machine-learning",
      title: {
        en: "Artificial Intelligence and Machine Learning",
        id: "Kecerdasan Buatan & Machine Learning",
      },
      shortDescription: {
        en: "Build generative AI assistants, computer vision pipelines, and ML models with Amazon Bedrock & SageMaker.",
        id: "Bangun asisten AI generatif, pipeline computer vision, dan model ML dengan Amazon Bedrock & SageMaker.",
      },
      fullDescription: {
        en: "Explore modern generative AI and applied machine learning on AWS. Students work hands-on with foundation models via Amazon Bedrock, build retrieval-augmented generation (RAG) workflows, and train custom ML models using Amazon SageMaker.",
        id: "Jelajahi AI generatif modern dan machine learning terapan di AWS. Mahasiswa praktik langsung dengan foundation model melalui Amazon Bedrock, membangun alur RAG, dan melatih model ML kustom di Amazon SageMaker.",
      },
      difficulty: "Intermediate",
      accentColor: "#8C4FFF",
      serviceTag: "Bedrock • SageMaker • Rekognition",
      awsServices: [
        "Amazon Bedrock",
        "Amazon SageMaker",
        "Amazon Rekognition",
        "Amazon Comprehend",
        "AWS Lambda",
      ],
      outcomes: {
        en: [
          "Integrate foundation models into student web apps via Bedrock APIs",
          "Design responsible AI prompts and document-aware RAG assistants",
          "Train, evaluate, and host an ML inference endpoint",
        ],
        id: [
          "Mengintegrasikan foundation model ke aplikasi web mahasiswa melalui API Bedrock",
          "Merancang prompt AI yang bertanggung jawab dan asisten RAG berbasis dokumen",
          "Melatih, mengevaluasi, dan meng-host endpoint inferensi ML",
        ],
      },
      duration: { en: "6-Week Applied AI Lab", id: "Lab AI Terapan 6 Minggu" },
    },
    {
      id: "prog-serverless",
      slug: "serverless-application-development",
      title: {
        en: "Serverless Application Development",
        id: "Pengembangan Aplikasi Serverless",
      },
      shortDescription: {
        en: "Architect event-driven backends that scale automatically using AWS Lambda, API Gateway, and DynamoDB.",
        id: "Rancang backend berbasis event yang skalabel otomatis dengan AWS Lambda, API Gateway, dan DynamoDB.",
      },
      fullDescription: {
        en: "Eliminate server management and focus on shipping product features. Learn event-driven patterns, REST and WebSocket APIs with API Gateway, single-table design in Amazon DynamoDB, and asynchronous messaging with SQS and EventBridge.",
        id: "Hilangkan beban pengelolaan server dan fokus pada pengembangan fitur produk. Pelajari pola event-driven, REST/WebSocket API dengan API Gateway, desain Amazon DynamoDB, serta antrean asinkron dengan SQS dan EventBridge.",
      },
      difficulty: "Intermediate",
      accentColor: "#00CFFF",
      serviceTag: "Lambda • API Gateway • DynamoDB",
      awsServices: [
        "AWS Lambda",
        "Amazon API Gateway",
        "Amazon DynamoDB",
        "Amazon EventBridge",
        "AWS SAM",
      ],
      outcomes: {
        en: [
          "Build zero-maintenance REST APIs with TypeScript or Python",
          "Model fast NoSQL schemas in Amazon DynamoDB",
          "Automate serverless deployments using AWS SAM",
        ],
        id: [
          "Membangun REST API tanpa pengelolaan server dengan TypeScript atau Python",
          "Memodelkan skema NoSQL berkecepatan tinggi di Amazon DynamoDB",
          "Mengotomatiskan deployment serverless menggunakan AWS SAM",
        ],
      },
      duration: { en: "5-Week Builder Sprint", id: "Sprint Pembangun 5 Minggu" },
    },
    {
      id: "prog-security",
      slug: "cloud-security-and-networking",
      title: {
        en: "Cloud Security and Networking",
        id: "Keamanan Cloud & Jaringan",
      },
      shortDescription: {
        en: "Design resilient VPC topologies, zero-trust access controls, encryption, and automated threat detection.",
        id: "Rancang topologi VPC yang tangguh, kontrol akses zero-trust, enkripsi, dan deteksi ancaman otomatis.",
      },
      fullDescription: {
        en: "Security is job zero in the cloud. Dive deep into Amazon VPC subnets, route tables, security groups, AWS WAF, KMS encryption, and continuous compliance monitoring with Amazon GuardDuty and CloudTrail.",
        id: "Keamanan adalah prioritas utama di cloud. Pelajari subnet Amazon VPC, tabel rute, security group, AWS WAF, enkripsi KMS, serta pemantauan kepatuhan berkelanjutan dengan Amazon GuardDuty dan CloudTrail.",
      },
      difficulty: "Intermediate",
      accentColor: "#0972D3",
      serviceTag: "VPC • WAF • KMS • GuardDuty",
      awsServices: [
        "Amazon VPC",
        "AWS WAF",
        "AWS KMS",
        "Amazon GuardDuty",
        "AWS CloudTrail",
      ],
      outcomes: {
        en: [
          "Architect multi-tier public and private VPC networks",
          "Protect web workloads against common exploits with AWS WAF",
          "Audit cloud activity logs and enforce least-privilege policies",
        ],
        id: [
          "Merancang jaringan VPC publik dan privat multi-lapis",
          "Melindungi beban kerja web dari eksploitasi umum dengan AWS WAF",
          "Mengaudit log aktivitas cloud dan menerapkan kebijakan least-privilege",
        ],
      },
      duration: { en: "5-Week Security Track", id: "Jalur Keamanan 5 Minggu" },
    },
    {
      id: "prog-devops",
      slug: "devops-and-cloud-infrastructure",
      title: {
        en: "DevOps and Cloud Infrastructure",
        id: "DevOps & Infrastruktur Cloud",
      },
      shortDescription: {
        en: "Automate infrastructure as code, container orchestration, and CI/CD pipelines at enterprise scale.",
        id: "Otomatiskan Infrastructure as Code, orkestrasi kontainer, dan pipeline CI/CD berskala enterprise.",
      },
      fullDescription: {
        en: "Bridge development and operations using modern cloud automation. Learn Docker containerization on Amazon ECS/EKS, Infrastructure as Code with AWS CDK and Terraform, and automated CI/CD pipelines with GitHub Actions and AWS CodePipeline.",
        id: "Jembatani pengembangan dan operasional dengan otomatisasi cloud modern. Pelajari kontainerisasi Docker di Amazon ECS/EKS, Infrastructure as Code dengan AWS CDK dan Terraform, serta pipeline CI/CD otomatis.",
      },
      difficulty: "Advanced",
      accentColor: "#10B981",
      serviceTag: "ECS • CDK • CodePipeline • CloudWatch",
      awsServices: [
        "Amazon ECS",
        "AWS CDK",
        "AWS CodePipeline",
        "Amazon CloudWatch",
        "Amazon ECR",
      ],
      outcomes: {
        en: [
          "Provision reproducible cloud environments via Infrastructure as Code",
          "Containerize and deploy microservices with zero-downtime rollouts",
          "Implement observability dashboards and automated alerts",
        ],
        id: [
          "Menyediakan lingkungan cloud yang dapat direproduksi melalui Infrastructure as Code",
          "Mengontainerisasi dan men-deploy microservice tanpa downtime",
          "Menerapkan dasbor observabilitas dan peringatan otomatis",
        ],
      },
      duration: { en: "6-Week Engineering Track", id: "Jalur Rekayasa 6 Minggu" },
    },
    {
      id: "prog-hackathons",
      slug: "hackathons-and-innovation-challenges",
      title: {
        en: "Hackathons and Innovation Challenges",
        id: "Hackathon & Tantangan Inovasi",
      },
      shortDescription: {
        en: "Collaborate in cross-faculty teams to prototype high-impact cloud solutions for real regional and global problems.",
        id: "Berkolaborasi dalam tim lintas fakultas untuk merancang solusi cloud berdampak nyata bagi tantangan lokal dan global.",
      },
      fullDescription: {
        en: "Put your skills to the test in high-energy team sprints. From ideation and cloud architecture reviews to live pitching, students across engineering, design, and business faculties collaborate to solve sustainability, education, and local industry challenges.",
        id: "Uji kemampuan Anda dalam sprint tim berenergi tinggi. Mulai dari ideasi, tinjauan arsitektur cloud, hingga presentasi langsung, mahasiswa lintas fakultas berkolaborasi menyelesaikan tantangan pendidikan, keberlanjutan, dan industri lokal.",
      },
      difficulty: "Beginner",
      accentColor: "#FF9900",
      serviceTag: "Team Sprints • Architecture • Pitching",
      awsServices: [
        "AWS Amplify",
        "Amazon Bedrock",
        "AWS Lambda",
        "Amazon DynamoDB",
      ],
      outcomes: {
        en: [
          "Ship a working cloud prototype in 24–48 hour team sprints",
          "Receive architecture mentorship from senior builders",
          "Present technical demos with confidence",
        ],
        id: [
          "Menghasilkan prototipe cloud yang berfungsi dalam sprint tim 24–48 jam",
          "Mendapatkan bimbingan arsitektur dari pembangun senior",
          "Mempresentasikan demo teknis dengan percaya diri",
        ],
      },
      duration: { en: "Seasonal Campus Sprints", id: "Sprint Kampus Berkala" },
    },
  ],
  events: [],
  projects: [],
  team: [
    {
      id: "team-president",
      fullName: "Mubarak Atheeb",
      position: "President",
      roleLabel: "President",
      studyProgram: "Nusa Putra University",
      photoUrl: "/images/team/1.jpg",
      bio: {
        en: "Leading the AWS Student Builder Club at Nusa Putra University, empowering students to master cloud computing, AI, and collaborative software engineering.",
        id: "Memimpin AWS Student Builder Club di Universitas Nusa Putra, memberdayakan mahasiswa untuk menguasai komputasi awan, AI, dan rekayasa perangkat lunak kolaboratif.",
      },
      featured: true,
      order: 1,
    },
    {
      id: "team-vp",
      fullName: "Uhail Ahamed",
      position: "Vice President",
      roleLabel: "Vice President",
      studyProgram: "Nusa Putra University",
      photoUrl: "/images/team/2.jpg",
      bio: {
        en: "Supporting club strategy, cross-division coordination, and student builder engagement at Nusa Putra University.",
        id: "Mendukung strategi klub, koordinasi lintas divisi, dan keterlibatan mahasiswa pembangun di Universitas Nusa Putra.",
      },
      order: 2,
    },
    {
      id: "team-secretary",
      fullName: "Maneesha Kalpani",
      position: "Secretary",
      roleLabel: "Secretary",
      studyProgram: "Nusa Putra University",
      photoUrl: "/images/team/4.jpg",
      bio: {
        en: "Managing club documentation, official correspondence, and operational records.",
        id: "Mengelola dokumentasi klub, korespondensi resmi, dan catatan operasional.",
      },
      order: 3,
    },
    {
      id: "team-treasurer",
      fullName: "Israt Jahan Esha",
      position: "Treasurer",
      roleLabel: "Treasurer",
      studyProgram: "Nusa Putra University",
      photoUrl: "/images/team/11.jpg",
      bio: {
        en: "Overseeing club budgeting, financial transparency, and resource allocation for workshops and events.",
        id: "Mengawasi anggaran klub, transparansi keuangan, dan alokasi sumber daya untuk lokakarya serta acara.",
      },
      order: 4,
    },
    {
      id: "team-tech-1",
      fullName: "Syifa Nurul Fadilah",
      position: "Technical Division",
      roleLabel: "Technical & Learning Team",
      studyProgram: "Nusa Putra University",
      photoUrl: "/images/team/5.jpg",
      bio: {
        en: "Designing cloud learning curricula, AWS hands-on labs, and technical mentorship sessions.",
        id: "Merancang kurikulum pembelajaran cloud, lab praktik AWS, dan sesi bimbingan teknis.",
      },
      order: 5,
    },
    {
      id: "team-tech-2",
      fullName: "Asma Gulab",
      position: "Technical Division",
      roleLabel: "Technical & Learning Team",
      studyProgram: "Nusa Putra University",
      photoUrl: "/images/team/6.jpg",
      bio: {
        en: "Facilitating AWS technical workshops and peer-to-peer cloud study jams.",
        id: "Memfasilitasi lokakarya teknis AWS dan study jam cloud antar mahasiswa.",
      },
      order: 6,
    },
    {
      id: "team-tech-3",
      fullName: "Bertania Yorena br Ginting",
      position: "Technical Division",
      roleLabel: "Technical & Learning Team",
      studyProgram: "Nusa Putra University",
      photoUrl: "/images/team/14.jpg",
      bio: {
        en: "Supporting technical curriculum delivery and cloud skill-building pathways.",
        id: "Mendukung penyampaian kurikulum teknis dan jalur peningkatan keterampilan cloud.",
      },
      order: 7,
    },
    {
      id: "team-tech-4",
      fullName: "Muhammad Nizar Wirapradana",
      position: "Technical Division",
      roleLabel: "Technical & Learning Team",
      studyProgram: "Nusa Putra University",
      photoUrl: "/images/team/15.jpg",
      bio: {
        en: "Contributing to cloud architecture labs, DevOps demos, and student technical guidance.",
        id: "Berkontribusi dalam lab arsitektur cloud, demo DevOps, dan bimbingan teknis mahasiswa.",
      },
      order: 8,
    },
    {
      id: "team-proj-1",
      fullName: "Misfar Mohammed",
      position: "Technical Division",
      roleLabel: "Project & Innovation Team",
      studyProgram: "Nusa Putra University",
      photoUrl: "/images/team/3.jpg",
      bio: {
        en: "Driving student innovation sprints, cloud prototypes, and collaborative engineering projects.",
        id: "Mendorong sprint inovasi mahasiswa, prototipe cloud, dan proyek rekayasa kolaboratif.",
      },
      order: 9,
    },
    {
      id: "team-proj-2",
      fullName: "Mughitsah Rimaya Al Mawla",
      position: "Technical Division",
      roleLabel: "Project & Innovation Team",
      studyProgram: "Nusa Putra University",
      photoUrl: "/images/team/7.jpg",
      bio: {
        en: "Coordinating real-world student project builds and hackathon solution ideation.",
        id: "Mengkoordinasikan pembangunan proyek nyata mahasiswa dan ideasi solusi hackathon.",
      },
      order: 10,
    },
    {
      id: "team-events-1",
      fullName: "Ahmed Noufal",
      position: "Event Management Division",
      roleLabel: "Events & Workshop Team",
      studyProgram: "Nusa Putra University",
      photoUrl: "/images/team/10.jpg",
      bio: {
        en: "Organizing campus workshops, tech talks, and community builder events.",
        id: "Mengorganisasi lokakarya kampus, tech talk, dan acara komunitas pembangun.",
      },
      order: 11,
    },
    {
      id: "team-media-1",
      fullName: "Fathima Nusra",
      position: "Creative and Media Division",
      roleLabel: "Media Team",
      studyProgram: "Nusa Putra University",
      photoUrl: "/images/team/13.jpg",
      bio: {
        en: "Crafting visual identity, event photography, and digital media storytelling for the club.",
        id: "Merancang identitas visual, fotografi acara, dan konten media digital untuk klub.",
      },
      order: 12,
    },
    {
      id: "team-pr-1",
      fullName: "Manahil Arsad",
      position: "Public Relations Division",
      roleLabel: "Public Relation & Communication Team",
      studyProgram: "Nusa Putra University",
      photoUrl: "/images/team/12.jpg",
      bio: {
        en: "Managing external communications, campus outreach, and community partnerships.",
        id: "Mengelola komunikasi eksternal, penjangkauan kampus, dan kemitraan komunitas.",
      },
      order: 13,
    },
    {
      id: "team-comm-1",
      fullName: "Abdullah Ahnaan",
      position: "Community Development Division",
      roleLabel: "Membership & Community Team",
      studyProgram: "Nusa Putra University",
      photoUrl: "/images/team/8.jpg",
      bio: {
        en: "Welcoming new student members and nurturing an inclusive, collaborative builder culture.",
        id: "Menyambut anggota mahasiswa baru dan membangun budaya pembangun yang inklusif serta kolaboratif.",
      },
      order: 14,
    },
    {
      id: "team-comm-2",
      fullName: "Mohammed Afran",
      position: "Community Development Division",
      roleLabel: "Membership & Community Team",
      studyProgram: "Nusa Putra University",
      photoUrl: "/images/team/9.jpg",
      bio: {
        en: "Supporting member onboarding, peer networking, and student community engagement.",
        id: "Mendukung orientasi anggota, jejaring rekan sebaya, dan keterlibatan komunitas mahasiswa.",
      },
      order: 15,
    },
  ],
  resources: [
    {
      id: "res-educate",
      title: "AWS Educate",
      description: {
        en: "Free cloud fundamentals courses, interactive hands-on labs in the AWS console, and career pathways tailored for students.",
        id: "Kursus dasar cloud gratis, lab praktik interaktif di konsol AWS, dan jalur karier khusus mahasiswa.",
      },
      url: "https://aws.amazon.com/education/awseducate/",
      level: "Beginner",
      category: "Student Platform",
      official: true,
    },
    {
      id: "res-skillbuilder",
      title: "AWS Skill Builder",
      description: {
        en: "Over 600+ free digital courses, role-based learning plans, exam prep, and Cloud Quest game-based learning.",
        id: "Lebih dari 600+ kursus digital gratis, rencana belajar berbasis peran, persiapan ujian, dan pembelajaran berbasis gim Cloud Quest.",
      },
      url: "https://skillbuilder.aws/",
      level: "All Levels",
      category: "Digital Learning",
      official: true,
    },
    {
      id: "res-buildercenter",
      title: "AWS Builder Center",
      description: {
        en: "Connect with global AWS builders, explore community articles, technical deep dives, and builder programs.",
        id: "Terhubung dengan pembangun AWS global, jelajahi artikel komunitas, pendalaman teknis, dan program pembangun.",
      },
      url: "https://builder.aws.com/",
      level: "All Levels",
      category: "Community Hub",
      official: true,
    },
    {
      id: "res-handson",
      title: "AWS Hands-On Tutorials",
      description: {
        en: "Step-by-step guided tutorials to launch real workloads—from serverless APIs to generative AI apps—in minutes.",
        id: "Tutorial terpandu langkah demi langkah untuk meluncurkan beban kerja nyata—dari API serverless hingga aplikasi AI generatif.",
      },
      url: "https://aws.amazon.com/getting-started/hands-on/",
      level: "Intermediate",
      category: "Hands-On Labs",
      official: true,
    },
    {
      id: "res-docs",
      title: "AWS Documentation",
      description: {
        en: "Authoritative technical references, SDK guides, CLI commands, and architectural best practices for every AWS service.",
        id: "Referensi teknis resmi, panduan SDK, perintah CLI, dan praktik terbaik arsitektur untuk setiap layanan AWS.",
      },
      url: "https://docs.aws.amazon.com/",
      level: "Advanced",
      category: "Reference",
      official: true,
    },
    {
      id: "res-training",
      title: "AWS Training and Certification",
      description: {
        en: "Official role-based certifications from Cloud Practitioner to Solutions Architect and Machine Learning Specialty.",
        id: "Sertifikasi resmi berbasis peran mulai dari Cloud Practitioner hingga Solutions Architect dan Machine Learning Specialty.",
      },
      url: "https://aws.amazon.com/training/",
      level: "All Levels",
      category: "Certifications",
      official: true,
    },
  ],
  gallery: [],
  faqs: [
    {
      id: "faq-1",
      order: 1,
      question: {
        en: "Who can join the AWS Student Builder Club?",
        id: "Siapa saja yang dapat bergabung dengan AWS Student Builder Club?",
      },
      answer: {
        en: "All active students at Nusa Putra University who have an official @nusaputra.ac.id university email address and a valid Student ID Card (KTM) are welcome to join.",
        id: "Semua mahasiswa aktif Universitas Nusa Putra yang memiliki email resmi universitas (@nusaputra.ac.id) dan Kartu Tanda Mahasiswa (KTM) yang masih berlaku dapat bergabung.",
      },
    },
    {
      id: "faq-2",
      order: 2,
      question: {
        en: "How do I register?",
        id: "Bagaimana cara mendaftar?",
      },
      answer: {
        en: "Click any 'Join the Club' button or scan the QR code in the Membership section to open our official registration form. Sign in with Google using your @nusaputra.ac.id email, complete your NIM, phone number, faculty, study program, and upload your KTM (max 10 MB).",
        id: "Klik tombol 'Gabung Klub' atau pindai kode QR di bagian Pendaftaran untuk membuka formulir resmi. Masuk dengan Google menggunakan email @nusaputra.ac.id, lengkapi NIM, nomor telepon, fakultas, program studi, dan unggah KTM Anda (maksimal 10 MB).",
      },
    },
    {
      id: "faq-3",
      order: 3,
      question: {
        en: "Do I need previous cloud computing experience?",
        id: "Apakah saya harus memiliki pengalaman komputasi awan sebelumnya?",
      },
      answer: {
        en: "No prior cloud experience is required. Our AWS Cloud Fundamentals track is specifically designed for complete beginners, while intermediate and advanced tracks challenge experienced builders.",
        id: "Tidak diperlukan pengalaman cloud sebelumnya. Jalur Dasar-Dasar AWS Cloud kami dirancang khusus bagi pemula, sementara jalur menengah dan lanjutan menantang pembangun yang sudah berpengalaman.",
      },
    },
    {
      id: "faq-4",
      order: 4,
      question: {
        en: "Can students from different faculties join?",
        id: "Apakah mahasiswa dari berbagai fakultas dapat bergabung?",
      },
      answer: {
        en: "Yes! Cloud technology and artificial intelligence impact every discipline. Students from Engineering, Computer Science, Business, Design, Law, and all other faculties at Nusa Putra University are encouraged to join.",
        id: "Ya! Teknologi cloud dan kecerdasan buatan berdampak pada setiap disiplin ilmu. Mahasiswa dari Teknik, Ilmu Komputer, Bisnis, Desain, Hukum, dan seluruh fakultas di Universitas Nusa Putra sangat dianjurkan bergabung.",
      },
    },
    {
      id: "faq-5",
      order: 5,
      question: {
        en: "What is the AWS Student Builder Kit?",
        id: "Apa itu AWS Student Builder Kit?",
      },
      answer: {
        en: "The AWS Student Builder Kit is a special builder starter resource opportunity shared with registered club members after completing their official club registration.",
        id: "AWS Student Builder Kit adalah kesempatan sumber daya awal pembangun khusus yang dibagikan kepada anggota terdaftar setelah menyelesaikan pendaftaran resmi klub.",
      },
    },
    {
      id: "faq-6",
      order: 6,
      question: {
        en: "How do I receive the AWS Student Builder Kit registration link?",
        id: "Bagaimana cara mendapatkan tautan pendaftaran AWS Student Builder Kit?",
      },
      answer: {
        en: "After completing your club registration through the official form, you will receive a confirmation email containing your unique registration number along with the AWS Student Builder Kit registration link.",
        id: "Setelah menyelesaikan pendaftaran klub melalui formulir resmi, Anda akan menerima email konfirmasi berisi nomor registrasi unik Anda beserta tautan pendaftaran AWS Student Builder Kit.",
      },
    },
    {
      id: "faq-7",
      order: 7,
      question: {
        en: "How can I participate in workshops?",
        id: "Bagaimana cara mengikuti lokakarya?",
      },
      answer: {
        en: "Once you register as a member, you will receive announcements for upcoming workshops, study jams, and hackathons. You can also check the Events section on this website for schedules and registration links.",
        id: "Setelah terdaftar sebagai anggota, Anda akan menerima pengumuman untuk lokakarya, study jam, dan hackathon mendatang. Anda juga dapat memeriksa bagian Acara di situs ini untuk jadwal dan tautan pendaftaran.",
      },
    },
    {
      id: "faq-8",
      order: 8,
      question: {
        en: "How do I access AWS learning resources?",
        id: "Bagaimana cara mengakses sumber belajar AWS?",
      },
      answer: {
        en: "Visit the AWS Learning Resources section on this website for direct links to AWS Educate, AWS Skill Builder, AWS Builder Center, AWS Hands-On Tutorials, AWS Documentation, and AWS Training and Certification.",
        id: "Kunjungi bagian Sumber Belajar AWS di situs ini untuk tautan langsung ke AWS Educate, AWS Skill Builder, AWS Builder Center, Tutorial Praktik AWS, Dokumentasi AWS, serta Pelatihan dan Sertifikasi AWS.",
      },
    },
  ],
  announcements: [],
  committeeTasks: [],
  settings: {
    vision: {
      en: "To cultivate a premier student-led cloud and artificial intelligence community at Nusa Putra University that empowers future technology leaders in Indonesia and beyond.",
      id: "Menumbuhkan komunitas mahasiswa komputasi awan dan kecerdasan buatan terkemuka di Universitas Nusa Putra yang memberdayakan calon pemimpin teknologi masa depan di Indonesia dan dunia.",
    },
    mission: {
      en: [
        "Provide accessible, hands-on AWS cloud and AI education for students across all faculties.",
        "Foster collaborative, project-based learning through technical workshops, study jams, and hackathons.",
        "Connect Nusa Putra University students with global AWS learning platforms, certifications, and builder communities.",
      ],
      id: [
        "Menyediakan edukasi cloud AWS dan AI yang mudah diakses serta berbasis praktik bagi mahasiswa lintas fakultas.",
        "Mendorong pembelajaran kolaboratif berbasis proyek melalui lokakarya teknis, study jam, dan hackathon.",
        "Menghubungkan mahasiswa Universitas Nusa Putra dengan platform pembelajaran AWS global, sertifikasi, dan komunitas pembangun.",
      ],
    },
    campusAddress:
      "Nusa Putra University, Jl. Raya Cibolang Kaler No. 21, Kab. Sukabumi, West Java 43152, Indonesia",
    socialLinks: {},
  },
};
