import { PrismaClient, Role, TaskPriority, TaskStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function daysFromNow(days: number): Date {
  const date = new Date();
  date.setHours(17, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date;
}

async function main() {
  console.log("Seeding TaskFlow Agency database...");

  const managerPasswordHash = await bcrypt.hash("Manager123!", 12);
  const employeePasswordHash = await bcrypt.hash("Employee123!", 12);
  const teamPasswordHash = await bcrypt.hash("TaskFlow2026!", 12);

  const employees = [
    {
      id: "user_elena_vance",
      name: "Elena Vance",
      email: "manager@taskflowagency.com",
      passwordHash: managerPasswordHash,
      role: Role.MANAGER,
      jobTitle: "Agency Director & Lead Strategist",
      department: "Leadership",
      avatarColor: "#1E293B",
    },
    {
      id: "user_maya_lin",
      name: "Maya Lin",
      email: "employee@taskflowagency.com",
      passwordHash: employeePasswordHash,
      role: Role.EMPLOYEE,
      jobTitle: "Senior SEO Specialist",
      department: "Organic Growth",
      avatarColor: "#2563EB",
    },
    {
      id: "user_marcus_thorne",
      name: "Marcus Thorne",
      email: "marcus.thorne@taskflowagency.com",
      passwordHash: teamPasswordHash,
      role: Role.MANAGER,
      jobTitle: "Account Director",
      department: "Client Accounts",
      avatarColor: "#0F172A",
    },
    {
      id: "user_sofia_ramirez",
      name: "Sofia Ramirez",
      email: "sofia.ramirez@taskflowagency.com",
      passwordHash: teamPasswordHash,
      role: Role.EMPLOYEE,
      jobTitle: "Account Manager",
      department: "Client Accounts",
      avatarColor: "#0284C7",
    },
    {
      id: "user_liam_oconnor",
      name: "Liam O'Connor",
      email: "liam.oconnor@taskflowagency.com",
      passwordHash: teamPasswordHash,
      role: Role.EMPLOYEE,
      jobTitle: "Paid Media Buyer",
      department: "Performance Media",
      avatarColor: "#1D4ED8",
    },
    {
      id: "user_priya_patel",
      name: "Priya Patel",
      email: "priya.patel@taskflowagency.com",
      passwordHash: teamPasswordHash,
      role: Role.EMPLOYEE,
      jobTitle: "Paid Social Specialist",
      department: "Performance Media",
      avatarColor: "#3B82F6",
    },
    {
      id: "user_noah_brooks",
      name: "Noah Brooks",
      email: "noah.brooks@taskflowagency.com",
      passwordHash: teamPasswordHash,
      role: Role.EMPLOYEE,
      jobTitle: "Lead Copywriter",
      department: "Content & Brand",
      avatarColor: "#475569",
    },
    {
      id: "user_chloe_laurent",
      name: "Chloe Laurent",
      email: "chloe.laurent@taskflowagency.com",
      passwordHash: teamPasswordHash,
      role: Role.EMPLOYEE,
      jobTitle: "Social Media Manager",
      department: "Social & Community",
      avatarColor: "#0369A1",
    },
    {
      id: "user_daniel_kim",
      name: "Daniel Kim",
      email: "daniel.kim@taskflowagency.com",
      passwordHash: teamPasswordHash,
      role: Role.EMPLOYEE,
      jobTitle: "Senior Brand & UI Designer",
      department: "Creative Studio",
      avatarColor: "#334155",
    },
    {
      id: "user_hannah_almansoor",
      name: "Hannah Al-Mansoor",
      email: "hannah.almansoor@taskflowagency.com",
      passwordHash: teamPasswordHash,
      role: Role.EMPLOYEE,
      jobTitle: "Motion & Visual Designer",
      department: "Creative Studio",
      avatarColor: "#1E40AF",
    },
    {
      id: "user_owen_gallagher",
      name: "Owen Gallagher",
      email: "owen.gallagher@taskflowagency.com",
      passwordHash: teamPasswordHash,
      role: Role.EMPLOYEE,
      jobTitle: "Analytics & CRO Specialist",
      department: "Data & Insights",
      avatarColor: "#0F766E",
    },
    {
      id: "user_zoe_bennett",
      name: "Zoe Bennett",
      email: "zoe.bennett@taskflowagency.com",
      passwordHash: teamPasswordHash,
      role: Role.EMPLOYEE,
      jobTitle: "Lifecycle & Email Strategist",
      department: "Retention Marketing",
      avatarColor: "#4338CA",
    },
  ];

  for (const emp of employees) {
    await prisma.user.upsert({
      where: { email: emp.email },
      update: {
        name: emp.name,
        passwordHash: emp.passwordHash,
        role: emp.role,
        jobTitle: emp.jobTitle,
        department: emp.department,
        avatarColor: emp.avatarColor,
      },
      create: emp,
    });
  }

  const projects = [
    {
      id: "proj_q1_paid_ads",
      name: "Q1 Paid Ads Campaign",
      clientName: "Luminary Skincare",
      clientIndustry: "D2C Beauty & Wellness",
      description:
        "Full-funnel Meta, Google Search, and YouTube acquisition campaign for the Q1 vitamin serum launch, including conversion landing pages and attribution tracking.",
      createdById: "user_elena_vance",
      memberIds: [
        "user_elena_vance",
        "user_marcus_thorne",
        "user_liam_oconnor",
        "user_priya_patel",
        "user_daniel_kim",
        "user_owen_gallagher",
        "user_maya_lin",
      ],
    },
    {
      id: "proj_website_seo",
      name: "Website SEO Overhaul",
      clientName: "Vanguard Cloud Systems",
      clientIndustry: "B2B SaaS",
      description:
        "Comprehensive technical SEO remediation, Core Web Vitals optimization, commercial comparison pages, and topic-cluster organic content architecture.",
      createdById: "user_elena_vance",
      memberIds: [
        "user_elena_vance",
        "user_sofia_ramirez",
        "user_maya_lin",
        "user_noah_brooks",
        "user_owen_gallagher",
        "user_daniel_kim",
      ],
    },
    {
      id: "proj_social_rebrand",
      name: "Social Media Rebrand",
      clientName: "Artisan Roasters Co.",
      clientIndustry: "Specialty Food & Beverage",
      description:
        "Visual identity refresh across Instagram, TikTok, and LinkedIn with modular motion templates, brand tone guidelines, and a 90-day editorial calendar.",
      createdById: "user_marcus_thorne",
      memberIds: [
        "user_elena_vance",
        "user_marcus_thorne",
        "user_sofia_ramirez",
        "user_chloe_laurent",
        "user_hannah_almansoor",
        "user_noah_brooks",
      ],
    },
    {
      id: "proj_lifecycle_launch",
      name: "Retention & Lifecycle Launch",
      clientName: "Peak Athletics",
      clientIndustry: "E-Commerce Apparel",
      description:
        "Automated welcome, abandoned-cart, and VIP loyalty email flows paired with seasonal drop landing pages and organic search performance benchmarks.",
      createdById: "user_elena_vance",
      memberIds: [
        "user_elena_vance",
        "user_marcus_thorne",
        "user_zoe_bennett",
        "user_maya_lin",
        "user_liam_oconnor",
        "user_hannah_almansoor",
      ],
    },
  ];

  for (const project of projects) {
    const { memberIds, ...projectData } = project;
    await prisma.project.upsert({
      where: { id: projectData.id },
      update: {
        name: projectData.name,
        clientName: projectData.clientName,
        clientIndustry: projectData.clientIndustry,
        description: projectData.description,
      },
      create: projectData,
    });

    for (const userId of memberIds) {
      await prisma.projectMember.upsert({
        where: {
          projectId_userId: {
            projectId: projectData.id,
            userId,
          },
        },
        update: {},
        create: {
          projectId: projectData.id,
          userId,
        },
      });
    }
  }

  const tasks = [
    // Project 1: Q1 Paid Ads Campaign (5 tasks)
    {
      id: "task_01",
      title: "Build Google Search exact-match campaign structure",
      description:
        "Segment high-intent skincare serum keywords into brand, competitor, and ingredient ad groups with updated negative keyword lists.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      dueDate: daysFromNow(-4),
      projectId: "proj_q1_paid_ads",
      assigneeId: "user_liam_oconnor",
      createdById: "user_elena_vance",
    },
    {
      id: "task_02",
      title: "Design 6 Meta static & carousel ad variations",
      description:
        "Deliver 1:1 and 4:5 creative concepts highlighting clinical hydration metrics and founder story proof points.",
      status: TaskStatus.REVIEW,
      priority: TaskPriority.HIGH,
      dueDate: daysFromNow(1),
      projectId: "proj_q1_paid_ads",
      assigneeId: "user_daniel_kim",
      createdById: "user_elena_vance",
    },
    {
      id: "task_03",
      title: "Configure GA4 & Meta CAPI server-side events",
      description:
        "Verify ViewContent, AddToCart, and Purchase deduplication parameters across staging and production checkout.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.URGENT,
      dueDate: daysFromNow(-1),
      projectId: "proj_q1_paid_ads",
      assigneeId: "user_owen_gallagher",
      createdById: "user_marcus_thorne",
    },
    {
      id: "task_04",
      title: "Audit landing page SEO metadata & page speed",
      description:
        "Ensure Q1 campaign landing pages pass Core Web Vitals, include canonical tags, and avoid duplicate indexation.",
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
      dueDate: daysFromNow(4),
      projectId: "proj_q1_paid_ads",
      assigneeId: "user_maya_lin",
      createdById: "user_elena_vance",
    },
    {
      id: "task_05",
      title: "Launch lookalike audience split test in Meta Ads",
      description:
        "Compare 1% repeat-purchaser lookalikes against broad interest targeting with $400/day initial learning budget.",
      status: TaskStatus.TODO,
      priority: TaskPriority.HIGH,
      dueDate: daysFromNow(6),
      projectId: "proj_q1_paid_ads",
      assigneeId: "user_priya_patel",
      createdById: "user_marcus_thorne",
    },

    // Project 2: Website SEO Overhaul (5 tasks)
    {
      id: "task_06",
      title: "Complete technical crawl & indexation audit",
      description:
        "Resolve 404 redirect chains, orphan docs pages, and malformed XML sitemaps uncovered in Screaming Frog export.",
      status: TaskStatus.DONE,
      priority: TaskPriority.URGENT,
      dueDate: daysFromNow(-5),
      projectId: "proj_website_seo",
      assigneeId: "user_maya_lin",
      createdById: "user_elena_vance",
    },
    {
      id: "task_07",
      title: "Map B2B commercial keyword clusters for Q1",
      description:
        "Prioritize 25 bottom-of-funnel SaaS infrastructure keywords with search volume, difficulty, and target landing URLs.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      dueDate: daysFromNow(2),
      projectId: "proj_website_seo",
      assigneeId: "user_maya_lin",
      createdById: "user_elena_vance",
    },
    {
      id: "task_08",
      title: "Draft 4 enterprise comparison landing pages",
      description:
        "Write conversion-focused comparison copy addressing security compliance, uptime SLAs, and migration speed.",
      status: TaskStatus.REVIEW,
      priority: TaskPriority.MEDIUM,
      dueDate: daysFromNow(3),
      projectId: "proj_website_seo",
      assigneeId: "user_noah_brooks",
      createdById: "user_sofia_ramirez",
    },
    {
      id: "task_09",
      title: "Fix structured data schema on product pages",
      description:
        "Implement JSON-LD SoftwareApplication and FAQPage schema across core solution pages and validate in Rich Results.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.URGENT,
      dueDate: daysFromNow(-2),
      projectId: "proj_website_seo",
      assigneeId: "user_maya_lin",
      createdById: "user_elena_vance",
    },
    {
      id: "task_10",
      title: "Prepare client executive SEO progress deck",
      description:
        "Compile baseline rankings, crawl health improvements, and 60-day organic pipeline milestones for Vanguard stakeholders.",
      status: TaskStatus.TODO,
      priority: TaskPriority.LOW,
      dueDate: daysFromNow(8),
      projectId: "proj_website_seo",
      assigneeId: "user_sofia_ramirez",
      createdById: "user_elena_vance",
    },

    // Project 3: Social Media Rebrand (4 tasks)
    {
      id: "task_11",
      title: "Deliver social brand visual kit & grid rules",
      description:
        "Finalize typography pairings, warm editorial overlays, and reusable Figma carousel components for Artisan Roasters.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      dueDate: daysFromNow(-3),
      projectId: "proj_social_rebrand",
      assigneeId: "user_hannah_almansoor",
      createdById: "user_marcus_thorne",
    },
    {
      id: "task_12",
      title: "Build 30-day Instagram & TikTok content calendar",
      description:
        "Schedule origin-story reels, barista brew tutorials, and weekly subscriber spotlights with approved hashtags.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      dueDate: daysFromNow(1),
      projectId: "proj_social_rebrand",
      assigneeId: "user_chloe_laurent",
      createdById: "user_marcus_thorne",
    },
    {
      id: "task_13",
      title: "Write brand voice playbook & caption templates",
      description:
        "Document conversational copy rules, roast-note vocabulary, and community reply frameworks for social managers.",
      status: TaskStatus.REVIEW,
      priority: TaskPriority.MEDIUM,
      dueDate: daysFromNow(2),
      projectId: "proj_social_rebrand",
      assigneeId: "user_noah_brooks",
      createdById: "user_marcus_thorne",
    },
    {
      id: "task_14",
      title: "Produce 3 animated reel bumper templates",
      description:
        "Export vertical 1080x1920 motion intros and lower-thirds matching the refreshed Artisan Roasters emblem.",
      status: TaskStatus.TODO,
      priority: TaskPriority.LOW,
      dueDate: daysFromNow(9),
      projectId: "proj_social_rebrand",
      assigneeId: "user_hannah_almansoor",
      createdById: "user_marcus_thorne",
    },

    // Project 4: Retention & Lifecycle Launch (4 tasks)
    {
      id: "task_15",
      title: "Build 5-part automated welcome email sequence",
      description:
        "Set up dynamic segmentation by sport category with personalized first-purchase incentive triggers in Klaviyo.",
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      dueDate: daysFromNow(-6),
      projectId: "proj_lifecycle_launch",
      assigneeId: "user_zoe_bennett",
      createdById: "user_elena_vance",
    },
    {
      id: "task_16",
      title: "Optimize seasonal drop landing pages for search",
      description:
        "Update internal linking, collection H1s, and meta descriptions ahead of Peak Athletics spring capsule drop.",
      status: TaskStatus.REVIEW,
      priority: TaskPriority.MEDIUM,
      dueDate: daysFromNow(3),
      projectId: "proj_lifecycle_launch",
      assigneeId: "user_maya_lin",
      createdById: "user_elena_vance",
    },
    {
      id: "task_17",
      title: "Configure abandoned-cart SMS & email cadence",
      description:
        "Implement 1-hour, 18-hour, and 48-hour recovery flows with dynamic cart item blocks and holdout test groups.",
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.URGENT,
      dueDate: daysFromNow(1),
      projectId: "proj_lifecycle_launch",
      assigneeId: "user_zoe_bennett",
      createdById: "user_marcus_thorne",
    },
    {
      id: "task_18",
      title: "Set up retargeting exclusions for VIP repeat buyers",
      description:
        "Sync high-LTV customer segments into Google and Meta audiences to prevent ad spend waste on recent purchasers.",
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
      dueDate: daysFromNow(5),
      projectId: "proj_lifecycle_launch",
      assigneeId: "user_liam_oconnor",
      createdById: "user_marcus_thorne",
    },
  ];

  for (const task of tasks) {
    await prisma.task.upsert({
      where: { id: task.id },
      update: {
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate,
        projectId: task.projectId,
        assigneeId: task.assigneeId,
        createdById: task.createdById,
      },
      create: task,
    });
  }

  console.log(
    `Seeded ${employees.length} employees, ${projects.length} client projects, and ${tasks.length} tasks.`
  );
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
