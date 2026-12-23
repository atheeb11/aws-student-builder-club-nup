import { CLUB_EMAIL } from "@/lib/constants";
import { ClubDataState } from "@/types/club";
import { DIVISION_MEMBERS } from "./committeeProfiles";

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
        en: "Launch a web server, store files in Amazon S3 and manage access to your first AWS project.",
        id: "Jalankan server web, simpan berkas di Amazon S3, dan atur akses ke proyek AWS pertamamu.",
      },
      fullDescription: {
        en: "Start with a simple website. Choose a region, launch an EC2 instance and use IAM to control who can change the files. Review the costs of the resources you create.",
        id: "Mulai dengan situs sederhana. Pilih region, jalankan instans EC2, dan gunakan IAM untuk mengatur siapa yang dapat mengubah berkas. Periksa biaya sumber daya yang kamu buat.",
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
      duration: { en: "4 weeks", id: "4 minggu" },
    },
    {
      id: "prog-data",
      slug: "data-and-model-testing",
      title: {
        en: "Working with Data on AWS",
        id: "Pengolahan Data di AWS",
      },
      shortDescription: {
        en: "Test a model on data it hasn’t seen before and investigate the predictions it gets wrong.",
        id: "Uji model dengan data baru dan telusuri penyebab prediksi yang keliru.",
      },
      fullDescription: {
        en: "Use Amazon SageMaker to train a model on part of a dataset. Compare its predictions with the remaining records, inspect the errors and connect the model to a small web application.",
        id: "Gunakan sebagian data untuk melatih model di Amazon SageMaker. Bandingkan hasil prediksinya dengan data yang tersisa, periksa kesalahannya, lalu hubungkan model ke aplikasi web sederhana.",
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
          "Separate training data from test data",
          "Compare predictions with known results",
          "Connect a web application to a model endpoint",
        ],
        id: [
          "Memisahkan data latih dan data uji",
          "Membandingkan prediksi dengan hasil yang diketahui",
          "Menghubungkan aplikasi web ke endpoint model",
        ],
      },
      duration: { en: "6 weeks", id: "6 minggu" },
    },
    {
      id: "prog-serverless",
      slug: "serverless-application-development",
      title: {
        en: "Serverless Application Development",
        id: "Pengembangan Aplikasi Serverless",
      },
      shortDescription: {
        en: "Build a small API with AWS Lambda and save the results in DynamoDB.",
        id: "Buat API sederhana dengan AWS Lambda dan simpan hasilnya di DynamoDB.",
      },
      fullDescription: {
        en: "Follow a request from API Gateway to a Lambda function, then store a record in DynamoDB. Use queues to handle work that can finish after the response is sent.",
        id: "Ikuti alur permintaan dari API Gateway ke fungsi Lambda, lalu simpan data di DynamoDB. Gunakan antrean untuk pekerjaan yang bisa diproses setelah respons terkirim.",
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
      duration: { en: "5 weeks", id: "5 minggu" },
    },
    {
      id: "prog-security",
      slug: "cloud-security-and-networking",
      title: {
        en: "Cloud Security and Networking",
        id: "Keamanan Cloud & Jaringan",
      },
      shortDescription: {
        en: "Set up public and private subnets in Amazon VPC, filter web requests with AWS WAF and review changes in AWS CloudTrail.",
        id: "Atur subnet publik dan privat di Amazon VPC, saring permintaan web dengan AWS WAF, lalu periksa perubahan di AWS CloudTrail.",
      },
      fullDescription: {
        en: "Map the network behind a web application and set up security groups. Use AWS KMS to manage encryption keys, investigate findings in Amazon GuardDuty and trace account activity in AWS CloudTrail.",
        id: "Petakan jaringan aplikasi web dan atur grup keamanan. Kelola kunci enkripsi dengan AWS KMS, selidiki temuan Amazon GuardDuty, lalu telusuri aktivitas akun di AWS CloudTrail.",
      },
      difficulty: "Intermediate",
      accentColor: "#0972D3",
      serviceTag: "VPC • WAF • CloudTrail",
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
      duration: { en: "5 weeks", id: "5 minggu" },
    },
    {
      id: "prog-devops",
      slug: "devops-and-cloud-infrastructure",
      title: {
        en: "DevOps and Cloud Infrastructure",
        id: "DevOps & Infrastruktur Cloud",
      },
      shortDescription: {
        en: "Package an application in Docker and automate its deployment to AWS.",
        id: "Kemas aplikasi dengan Docker dan jalankan proses penerbitan ke AWS secara otomatis.",
      },
      fullDescription: {
        en: "Describe your infrastructure in code, deploy a container and run automated checks when a teammate pushes a change. Review logs to find out why a release failed.",
        id: "Tulis konfigurasi infrastruktur dalam kode, jalankan kontainer, lalu uji perubahan kode dari rekan satu tim secara otomatis. Gunakan log untuk mencari penyebab kegagalan rilis.",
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
      duration: { en: "6 weeks", id: "6 minggu" },
    },
    {
      id: "prog-hackathons",
      slug: "hackathons-and-innovation-challenges",
      title: {
        en: "Hackathons and Team Projects",
        id: "Hackathon dan Proyek Tim",
      },
      shortDescription: {
        en: "Pick a problem on campus, build a working prototype and present it with your team.",
        id: "Pilih masalah di kampus, buat prototipe yang bisa dicoba, lalu presentasikan bersama tim.",
      },
      fullDescription: {
        en: "Start by finding out who needs the project. Choose one feature you can build in a weekend, divide up the work and show how your prototype solves the problem.",
        id: "Tentukan siapa yang membutuhkan proyekmu. Pilih satu fitur yang bisa dibuat dalam satu akhir pekan, bagi tugas, dan tunjukkan cara kerja prototipemu.",
      },
      difficulty: "All Levels",
      accentColor: "#FF9900",
      serviceTag: "Amplify • Lambda • DynamoDB",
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
      duration: { en: "24–48 hours", id: "24–48 jam" },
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
        en: "Leads the committee and works with student teams to plan AWS workshops and campus projects.",
        id: "Memimpin pengurus dan bekerja sama dengan tim mahasiswa untuk merencanakan lokakarya AWS dan proyek kampus.",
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
        en: "Helps the divisions coordinate workshops and membership activities.",
        id: "Membantu koordinasi lokakarya dan kegiatan anggota antardivisi.",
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
        en: "Keeps club records and handles official correspondence.",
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
        en: "Manages the club budget and tracks spending on workshops and events.",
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
        en: "Plans AWS labs and helps members learn cloud fundamentals.",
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
        en: "Runs AWS workshops and study sessions with other students.",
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
        en: "Helps students work through cloud exercises during study sessions.",
        id: "Mendampingi mahasiswa saat mengerjakan latihan cloud dalam sesi belajar bersama.",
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
        en: "Helps students design cloud applications and practice DevOps.",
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
        en: "Helps student teams plan and test prototypes.",
        id: "Mendampingi tim mahasiswa dalam merancang dan menguji prototipe.",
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
        en: "Helps teams choose a project and prepare for hackathons.",
        id: "Membantu tim memilih proyek dan mempersiapkan diri untuk hackathon.",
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
        en: "Organizes workshops, technical talks and club events.",
        id: "Menyelenggarakan lokakarya, diskusi teknologi, dan acara klub.",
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
        en: "Designs club graphics, photographs events and creates digital content.",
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
        en: "Coordinates campus outreach and works with community partners.",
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
        en: "Welcomes new members and helps them find a study group.",
        id: "Menyambut anggota baru dan membantu mereka menemukan kelompok belajar.",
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
        en: "Introduces new members to other students with similar interests.",
        id: "Memperkenalkan anggota baru kepada mahasiswa dengan minat yang sama.",
      },
      order: 15,
    },
    ...DIVISION_MEMBERS.map((profile, index) => ({
      id: profile.id,
      fullName: profile.fullName,
      position: profile.position,
      roleLabel: profile.teamName,
      studyProgram: "Nusa Putra University",
      photoUrl: profile.posterUrl,
      bio: profile.bio,
      order: 16 + index,
    })),
  ],
  resources: [
    {
      id: "res-educate",
      title: "AWS Educate",
      description: {
        en: "Try a guided cloud lab or take an introductory course for students.",
        id: "Coba latihan cloud terpandu atau ikuti kursus pengantar untuk mahasiswa.",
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
        en: "Choose a course, follow a study plan or practice for a certification exam.",
        id: "Pilih kursus, ikuti rencana belajar, atau berlatih untuk ujian sertifikasi.",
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
        en: "Read project notes and tutorials written by people who use AWS.",
        id: "Baca catatan proyek dan tutorial dari sesama pengguna AWS.",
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
        en: "Follow a tutorial to host a website or build a serverless API.",
        id: "Ikuti tutorial untuk menerbitkan situs web atau membuat API serverless.",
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
        en: "Look up a service, check a command or find a code example.",
        id: "Cari panduan layanan, periksa perintah, atau temukan contoh kode.",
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
        en: "Compare certification options and find the exam guide for your chosen course.",
        id: "Bandingkan pilihan sertifikasi dan temukan panduan ujian yang sesuai.",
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
        en: "Active students from any faculty at Nusa Putra University who have an official @nusaputra.ac.id university email address and a valid Student ID Card (KTM) are welcome to join.",
        id: "Mahasiswa aktif dari semua fakultas Universitas Nusa Putra yang memiliki email resmi universitas (@nusaputra.ac.id) dan Kartu Tanda Mahasiswa (KTM) yang masih berlaku dapat bergabung.",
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
        en: "Select “Join the Club” or scan the membership QR code. On the club’s registration page, continue to the Google-hosted form. Sign in, enter your @nusaputra.ac.id address and student details, then upload a clear copy of your KTM (up to 10 MB).",
        id: "Pilih “Gabung Klub” atau pindai kode QR pendaftaran. Di halaman pendaftaran klub, lanjutkan ke formulir yang dihosting oleh Google. Masuk, isi email @nusaputra.ac.id dan data mahasiswa, lalu unggah salinan KTM yang jelas (maksimal 10 MB).",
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
        en: "No. Start with AWS Cloud Fundamentals. You’ll learn how to host a website and manage access to its files.",
        id: "Tidak. Mulai dari Dasar-Dasar AWS Cloud untuk belajar menerbitkan situs web dan mengatur akses ke berkasnya.",
      },
    },
    {
      id: "faq-4",
      order: 4,
      question: {
        en: "When and where do we meet? What does it cost?",
        id: "Kapan dan di mana kegiatan berlangsung? Berapa biayanya?",
      },
      answer: {
        en: "There’s no payment step on the membership form. We post times in WIB (UTC+7) for each event. Check the listing for the campus room in Sukabumi or the online platform and whether entry is free or paid.",
        id: "Tidak ada tahap pembayaran saat mengisi formulir keanggotaan. Waktu setiap acara dicantumkan dalam WIB (UTC+7). Lihat pengumuman acara untuk mengetahui ruangan di kampus Sukabumi atau platform daring serta apakah acaranya gratis atau berbayar.",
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
        en: "The kit includes club merchandise such as a T-shirt and hoodie. If you receive an invitation, use the size charts in the kit form to select each size separately. Kits are subject to availability.",
        id: "Kit berisi perlengkapan seperti kaus dan hoodie. Jika kamu mendapat undangan, gunakan tabel ukuran di formulir kit untuk memilih ukuran masing-masing. Pembagian kit mengikuti ketersediaan stok.",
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
        en: "After your KTM is approved, check your university email for the kit invitation. Open the link, sign in with that email address and enter your club registration number. You can use “Show my number” if you don’t have it handy.",
        id: "Setelah KTM disetujui, cek undangan kit di email kampusmu. Buka tautannya, masuk dengan email yang sama, lalu masukkan nomor pendaftaran anggota. Pilih “Lihat nomor saya” jika kamu lupa nomornya.",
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
        en: "Choose a session in Events and follow its registration link. To hear about new sessions, enter your email, select “Notify me” and confirm your address. You can unsubscribe from any event email.",
        id: "Pilih sesi di bagian Acara dan buka tautan pendaftarannya. Untuk menerima kabar acara baru, masukkan email, pilih “Beri tahu saya”, lalu konfirmasi alamat Anda. Anda dapat berhenti melalui email acara.",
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
        en: "Open Resources and choose a course, tutorial or guide. If you’re new to cloud computing, start with AWS Educate.",
        id: "Buka bagian Sumber Belajar dan pilih kursus, tutorial, atau panduan. Jika baru mengenal cloud, mulailah dari AWS Educate.",
      },
    },
  ],
  announcements: [],
  committeeTasks: [],
  settings: {
    contactEmail: CLUB_EMAIL,
    vision: {
      en: "We want every Nusa Putra student to have a place on campus to learn how cloud applications work, whatever their major.",
      id: "Kami ingin mahasiswa dari semua program studi di Universitas Nusa Putra punya tempat untuk belajar cara kerja aplikasi cloud.",
    },
    mission: {
      en: [
        "Run practical AWS workshops for students from every faculty.",
        "Help members form teams and test their projects together.",
        "Share study materials and help new members get started.",
      ],
      id: [
        "Mengadakan lokakarya AWS untuk mahasiswa lintas fakultas.",
        "Membantu anggota membentuk tim dan menguji proyek bersama.",
        "Berbagi bahan belajar dan mendampingi anggota baru.",
      ],
    },
    campusAddress:
      "Nusa Putra University, Jl. Raya Cibolang Kaler No. 21, Kab. Sukabumi, West Java 43152, Indonesia",
    socialLinks: {},
  },
};
