export const POLICIES = [
  { id: "POL-2024-001", title: "PM Kisan Samman Nidhi Yojana", ministry: "Ministry of Agriculture", department: "Dept. of Agriculture & Farmers Welfare", category: "Agriculture", status: "Active", state: "National", date: "2024-01-15", description: "Provides direct income support of ₹6,000 per year to eligible small and marginal farmers across India in three equal installments.", eligibility: ["Small and marginal farmers", "Land holding up to 2 hectares", "Indian citizen", "Age 18+"], benefits: "₹6,000 per year in three installments of ₹2,000 each", applicationProcess: "Apply online through PM-KISAN portal or nearest Common Service Centre", views: 124580, applications: 89432 },
  { id: "POL-2024-002", title: "Ayushman Bharat – PM Jan Arogya Yojana", ministry: "Ministry of Health & Family Welfare", department: "National Health Authority", category: "Healthcare", status: "Active", state: "National", date: "2023-09-23", description: "World's largest health insurance scheme providing coverage of ₹5 lakh per family per year for secondary and tertiary hospitalization.", eligibility: ["Families listed in SECC database", "Below Poverty Line households", "No existing government health cover"], benefits: "₹5 lakh health cover per family per year", applicationProcess: "Register via Ayushman Bharat portal or empanelled hospital", views: 298450, applications: 145780 },
  { id: "POL-2024-003", title: "Pradhan Mantri Awas Yojana – Urban", ministry: "Ministry of Housing & Urban Affairs", department: "Housing for All Mission", category: "Housing", status: "Active", state: "National", date: "2023-06-25", description: "Housing for All mission to provide affordable housing to urban poor through interest subsidy on home loans.", eligibility: ["Annual household income up to ₹18 lakh", "First-time home buyer", "No existing pucca house"], benefits: "Interest subsidy up to ₹2.67 lakh on home loans", applicationProcess: "Apply through Urban Local Bodies or online portal", views: 187230, applications: 98560 },
  { id: "POL-2024-004", title: "Beti Bachao Beti Padhao", ministry: "Ministry of Women & Child Development", department: "Dept. of Women Empowerment", category: "Social Welfare", status: "Active", state: "National", date: "2024-02-10", description: "Scheme to address declining Child Sex Ratio and promote welfare and empowerment of the girl child.", eligibility: ["Girl child from birth", "All economic backgrounds", "Registered birth"], benefits: "Education support, scholarships, awareness programs", applicationProcess: "Register at district collectorate or nearest Anganwadi centre", views: 94200, applications: 67340 },
  { id: "POL-2024-005", title: "Startup India Seed Fund Scheme", ministry: "Ministry of Commerce & Industry", department: "DPIIT", category: "Entrepreneurship", status: "Active", state: "National", date: "2024-03-01", description: "Provides financial assistance to startups for proof of concept, prototype development, product trials and market entry.", eligibility: ["DPIIT recognized startup", "Less than 2 years of incorporation", "Not received >₹10 lakh funding"], benefits: "Up to ₹50 lakh grant funding", applicationProcess: "Apply through Startup India portal with DPIIT recognition", views: 56780, applications: 23450 },
  { id: "POL-2024-006", title: "PM MUDRA Yojana", ministry: "Ministry of Finance", department: "Department of Financial Services", category: "Finance", status: "Active", state: "National", date: "2023-11-15", description: "Provides collateral-free microfinance loans up to ₹10 lakh to non-corporate, non-farm small/micro enterprises.", eligibility: ["Non-corporate business entities", "Small manufacturers and shopkeepers", "Not a loan defaulter"], benefits: "Loans from ₹50,000 to ₹10 lakh at subsidized interest rates", applicationProcess: "Apply through any bank, NBFC or MFI", views: 203450, applications: 178920 },
  { id: "POL-2024-007", title: "National Pension System – Atal Pension Yojana", ministry: "Ministry of Finance", department: "PFRDA", category: "Finance", status: "Pending", state: "National", date: "2024-04-01", description: "Guaranteed pension scheme for unorganized sector workers focusing on voluntary retirement savings.", eligibility: ["Age 18-40 years", "Bank account holder", "Not an income taxpayer"], benefits: "₹1,000 – ₹5,000 monthly pension after age 60", applicationProcess: "Apply at bank branch or through net banking", views: 78900, applications: 45230 },
  { id: "POL-2024-008", title: "Digital India Skill Development Programme", ministry: "Ministry of Electronics & IT", department: "NIELIT", category: "Technology", status: "Draft", state: "National", date: "2024-05-15", description: "Upskilling programme to train 1 crore citizens in digital literacy and emerging technologies by 2025.", eligibility: ["Age 14-45 years", "Minimum 8th standard pass", "Access to internet"], benefits: "Free training certification + job placement support", applicationProcess: "Register on Digital India portal", views: 34500, applications: 12300 },
];

export const SCHEMES = [
  { id: "SCH-2024-001", title: "National Scholarship Portal – Central Sector", ministry: "Ministry of Education", category: "Education", status: "Open", deadline: "2026-11-30", benefit: "₹12,000 – ₹25,000 per year", applicants: 456000, date: "2024-01-15", createdAt: "2024-01-15T00:00:00.000Z" },
  { id: "SCH-2024-002", title: "PM Ujjwala Yojana 2.0", ministry: "Ministry of Petroleum & Natural Gas", category: "Energy", status: "Open", deadline: "2026-03-31", benefit: "Free LPG connection + refill subsidy", applicants: 234500, date: "2024-02-20", createdAt: "2024-02-20T00:00:00.000Z" },
  { id: "SCH-2024-003", title: "Sukanya Samriddhi Yojana", ministry: "Ministry of Finance", category: "Finance", status: "Open", deadline: "Ongoing", benefit: "8.2% annual interest + tax benefits", applicants: 789000, date: "2023-11-10", createdAt: "2023-11-10T00:00:00.000Z" },
  { id: "SCH-2024-004", title: "National Apprenticeship Training Scheme", ministry: "Ministry of Skill Development", category: "Employment", status: "Open", deadline: "2026-12-31", benefit: "₹7,700 – ₹14,499 monthly stipend", applicants: 123400, date: "2024-03-12", createdAt: "2024-03-12T00:00:00.000Z" },
  { id: "SCH-2024-005", title: "PM Scholarship Scheme for Central Armed Police Forces", ministry: "Ministry of Home Affairs", category: "Education", status: "Closed", deadline: "2026-09-30", benefit: "₹3,000 per month for boys, ₹3,500 for girls", applicants: 89000, date: "2024-04-05", createdAt: "2024-04-05T00:00:00.000Z" },
];

export const NOTIFICATIONS_DATA = [
  { id: 1, type: "policy", title: "New Policy Alert: Digital India 3.0", message: "A new policy under Digital India initiative has been published. Review and check your eligibility.", time: "2 hours ago", read: false, priority: "high" },
  { id: 2, type: "scheme", title: "PM Kisan – December Installment Released", message: "The December 2024 installment of ₹2,000 has been released. Check your account.", time: "5 hours ago", read: false, priority: "high" },
  { id: 3, type: "eligibility", title: "3 New Schemes Match Your Profile", message: "Based on your eligibility profile, 3 new schemes have been identified for you.", time: "1 day ago", read: false, priority: "medium" },
  { id: 4, type: "system", title: "Profile Updated Successfully", message: "Your profile information has been saved and updated.", time: "2 days ago", read: true, priority: "low" },
  { id: 5, type: "policy", title: "PM Awas Yojana – Application Window Open", message: "Urban housing scheme applications are now open for 2024-25 financial year.", time: "3 days ago", read: true, priority: "medium" },
  { id: 6, type: "scheme", title: "Ayushman Bharat Card Renewal Reminder", message: "Your Ayushman Bharat health card expires in 30 days. Renew to continue benefits.", time: "4 days ago", read: true, priority: "medium" },
  { id: 7, type: "system", title: "Scheduled Maintenance", message: "Planned system maintenance on Dec 20, 2024 from 2-4 AM IST.", time: "5 days ago", read: true, priority: "low" },
];

export const CHART_TRENDS = [
  { month: "Jun", policies: 42, schemes: 18, applications: 5200 },
  { month: "Jul", policies: 48, schemes: 22, applications: 6800 },
  { month: "Aug", policies: 55, schemes: 19, applications: 7200 },
  { month: "Sep", policies: 61, schemes: 28, applications: 9100 },
  { month: "Oct", policies: 58, schemes: 24, applications: 8400 },
  { month: "Nov", policies: 72, schemes: 31, applications: 11200 },
  { month: "Dec", policies: 84, schemes: 37, applications: 13800 },
];

export const CHART_DEPT = [
  { dept: "Agriculture", policies: 45, schemes: 23 },
  { dept: "Health", policies: 38, schemes: 31 },
  { dept: "Education", policies: 52, schemes: 28 },
  { dept: "Finance", policies: 29, schemes: 19 },
  { dept: "Housing", policies: 34, schemes: 15 },
  { dept: "Industry", policies: 41, schemes: 22 },
];

export const CHART_CATEGORY = [
  { name: "Agriculture", value: 28, color: "#2F6F5E" },
  { name: "Healthcare", value: 22, color: "#D4A373" },
  { name: "Education", value: 19, color: "#90BFB5" },
  { name: "Finance", value: 15, color: "#E7B95E" },
  { name: "Housing", value: 10, color: "#6BA08D" },
  { name: "Other", value: 6, color: "#C4C9C7" },
];

export const CHART_USER_GROWTH = [
  { month: "Jan", citizens: 12000, government: 450 },
  { month: "Feb", citizens: 18500, government: 480 },
  { month: "Mar", citizens: 24200, government: 510 },
  { month: "Apr", citizens: 31000, government: 540 },
  { month: "May", citizens: 38500, government: 575 },
  { month: "Jun", citizens: 46000, government: 612 },
  { month: "Jul", citizens: 54200, government: 645 },
];

export const AUDIT_LOGS = [
  { id: "AUD-001", user: "Rajesh Kumar", role: "Government", action: "Published Policy", resource: "PM Kisan Yojana Update v2.1", time: "2024-12-10 14:23", ip: "192.168.1.45", severity: "info" },
  { id: "AUD-002", user: "Priya Singh", role: "Admin", action: "User Suspended", resource: "User ID: USR-4521", time: "2024-12-10 13:45", ip: "10.0.0.12", severity: "warning" },
  { id: "AUD-003", user: "Amit Sharma", role: "Citizen", action: "Scheme Application", resource: "Ayushman Bharat Card", time: "2024-12-10 12:30", ip: "203.45.67.89", severity: "info" },
  { id: "AUD-004", user: "Kavita Reddy", role: "Government", action: "Policy Archived", resource: "Old Housing Scheme 2019", time: "2024-12-10 11:15", ip: "192.168.2.31", severity: "warning" },
  { id: "AUD-005", user: "System", role: "System", action: "Backup Completed", resource: "Database Backup v3.4.1", time: "2024-12-10 02:00", ip: "localhost", severity: "success" },
  { id: "AUD-006", user: "Dr. Anand Verma", role: "Government", action: "Policy Draft Created", resource: "Digital Literacy Mission 2025", time: "2024-12-09 16:40", ip: "192.168.3.12", severity: "info" },
  { id: "AUD-007", user: "System", role: "System", action: "Failed Login Attempt", resource: "User: unknown@test.com", time: "2024-12-09 14:20", ip: "45.67.89.123", severity: "error" },
];

export const USERS_DATA = [
  { id: "USR-001", name: "Rajesh Kumar", email: "rajesh.k@gov.in", role: "Government", dept: "Ministry of Agriculture", status: "Active", joined: "2024-01-15", lastLogin: "2 hours ago" },
  { id: "USR-002", name: "Priya Sharma", email: "priya.s@citizen.in", role: "Citizen", dept: "—", status: "Active", joined: "2024-03-22", lastLogin: "1 day ago" },
  { id: "USR-003", name: "Dr. Anil Gupta", email: "anil.g@gov.in", role: "Government", dept: "Ministry of Health", status: "Active", joined: "2023-11-08", lastLogin: "5 hours ago" },
  { id: "USR-004", name: "Meera Reddy", email: "meera.r@citizen.in", role: "Citizen", dept: "—", status: "Inactive", joined: "2024-05-14", lastLogin: "30 days ago" },
  { id: "USR-005", name: "Suresh Patel", email: "suresh.p@gov.in", role: "Government", dept: "Ministry of Finance", status: "Active", joined: "2023-08-20", lastLogin: "3 hours ago" },
  { id: "USR-006", name: "Kavita Reddy", email: "kavita.r@admin.in", role: "Admin", dept: "System Administration", status: "Active", joined: "2023-01-10", lastLogin: "1 hour ago" },
  { id: "USR-007", name: "Manish Yadav", email: "manish.y@citizen.in", role: "Citizen", dept: "—", status: "Active", joined: "2024-07-08", lastLogin: "3 days ago" },
];
