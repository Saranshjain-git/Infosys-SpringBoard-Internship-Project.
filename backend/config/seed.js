const Role = require('../models/Role');
const Department = require('../models/Department');
const Policy = require('../models/Policy');
const Scheme = require('../models/Scheme');

const seedData = async () => {
  try {
    // 1. Seed Roles
    const roleCount = await Role.countDocuments();
    if (roleCount === 0) {
      console.log('Seeding baseline Roles...');
      await Role.create([
        {
          name: 'citizen',
          permissions: ['search_policies', 'compare_policies', 'check_eligibility', 'apply_schemes', 'submit_feedback'],
          description: 'Standard citizen profile'
        },
        {
          name: 'government',
          permissions: ['manage_policies', 'manage_schemes', 'process_applications', 'view_analytics', 'view_reports'],
          description: 'Government official account'
        },
        {
          name: 'admin',
          permissions: ['manage_users', 'manage_departments', 'manage_policies', 'manage_schemes', 'view_audit_logs', 'view_analytics', 'manage_feedback'],
          description: 'System administrator profile'
        }
      ]);
      console.log('Roles seeded successfully.');
    }

    // 2. Seed Departments
    const deptCount = await Department.countDocuments();
    if (deptCount === 0) {
      console.log('Seeding baseline Departments...');
      await Department.create([
        { name: 'Dept. of Agriculture & Farmers Welfare', code: 'DAFW', ministry: 'Ministry of Agriculture', description: 'Agricultural development policies' },
        { name: 'National Health Authority', code: 'NHA', ministry: 'Ministry of Health & Family Welfare', description: 'Healthcare access systems' },
        { name: 'Housing for All Mission', code: 'HAM', ministry: 'Ministry of Housing & Urban Affairs', description: 'Urban housing expansion' },
        { name: 'Dept. of Women Empowerment', code: 'DWE', ministry: 'Ministry of Women & Child Development', description: 'Welfare of girls and child development' },
        { name: 'DPIIT', code: 'DPIIT', ministry: 'Ministry of Commerce & Industry', description: 'Startup incubation seed systems' },
        { name: 'Department of Financial Services', code: 'DFS', ministry: 'Ministry of Finance', description: 'Banking and financial operations' }
      ]);
      console.log('Departments seeded successfully.');
    }

    // 3. Seed Policies
    const policyCount = await Policy.countDocuments();
    if (policyCount === 0) {
      console.log('Seeding baseline Policies...');
      const policies = [
        {
          policyId: 'POL-2024-001',
          title: 'PM Kisan Samman Nidhi Yojana',
          ministry: 'Ministry of Agriculture',
          department: 'Dept. of Agriculture & Farmers Welfare',
          category: 'Agriculture',
          status: 'Published',
          state: 'National',
          description: 'Provides direct income support of ₹6,000 per year to eligible small and marginal farmers across India in three equal installments.',
          eligibility: ['Small and marginal farmers', 'Land holding up to 2 hectares', 'Indian citizen', 'Age 18+'],
          benefits: '₹6,000 per year in three installments of ₹2,000 each',
          applicationProcess: 'Apply online through PM-KISAN portal or nearest Common Service Centre',
          views: 1258,
          applicationsCount: 894
        },
        {
          policyId: 'POL-2024-002',
          title: 'Ayushman Bharat – PM Jan Arogya Yojana',
          ministry: 'Ministry of Health & Family Welfare',
          department: 'National Health Authority',
          category: 'Healthcare',
          status: 'Published',
          state: 'National',
          description: "World's largest health insurance scheme providing coverage of ₹5 lakh per family per year for secondary and tertiary hospitalization.",
          eligibility: ['Families listed in SECC database', 'Below Poverty Line households', 'No existing government health cover'],
          benefits: '₹5 lakh health cover per family per year',
          applicationProcess: 'Register via Ayushman Bharat portal or empanelled hospital',
          views: 2984,
          applicationsCount: 1457
        },
        {
          policyId: 'POL-2024-003',
          title: 'Pradhan Mantri Awas Yojana – Urban',
          ministry: 'Ministry of Housing & Urban Affairs',
          department: 'Housing for All Mission',
          category: 'Housing',
          status: 'Published',
          state: 'National',
          description: 'Housing for All mission to provide affordable housing to urban poor through interest subsidy on home loans.',
          eligibility: ['Annual household income up to ₹18 lakh', 'First-time home buyer', 'No existing pucca house'],
          benefits: 'Interest subsidy up to ₹2.67 lakh on home loans',
          applicationProcess: 'Apply through Urban Local Bodies or online portal',
          views: 1872,
          applicationsCount: 985
        },
        {
          policyId: 'POL-2024-004',
          title: 'Beti Bachao Beti Padhao',
          ministry: 'Ministry of Women & Child Development',
          department: 'Dept. of Women Empowerment',
          category: 'Social Welfare',
          status: 'Published',
          state: 'National',
          description: 'Scheme to address declining Child Sex Ratio and promote welfare and empowerment of the girl child.',
          eligibility: ['Girl child from birth', 'All economic backgrounds', 'Registered birth'],
          benefits: 'Education support, scholarships, awareness programs',
          applicationProcess: 'Register at district collectorate or nearest Anganwadi centre',
          views: 942,
          applicationsCount: 673
        },
        {
          policyId: 'POL-2024-005',
          title: 'Startup India Seed Fund Scheme',
          ministry: 'Ministry of Commerce & Industry',
          department: 'DPIIT',
          category: 'Entrepreneurship',
          status: 'Published',
          state: 'National',
          description: 'Provides financial assistance to startups for proof of concept, prototype development, product trials and market entry.',
          eligibility: ['DPIIT recognized startup', 'Less than 2 years of incorporation', 'Not received >₹10 lakh funding'],
          benefits: 'Up to ₹50 lakh grant funding',
          applicationProcess: 'Apply through Startup India portal with DPIIT recognition',
          views: 567,
          applicationsCount: 234
        },
        {
          policyId: 'POL-2024-006',
          title: 'PM MUDRA Yojana',
          ministry: 'Ministry of Finance',
          department: 'Department of Financial Services',
          category: 'Finance',
          status: 'Published',
          state: 'National',
          description: 'Provides collateral-free microfinance loans up to ₹10 lakh to non-corporate, non-farm small/micro enterprises.',
          eligibility: ['Non-corporate business entities', 'Small manufacturers and shopkeepers', 'Not a loan defaulter'],
          benefits: 'Loans from ₹50,000 to ₹10 lakh at subsidized interest rates',
          applicationProcess: 'Apply through any bank, NBFC or MFI',
          views: 2034,
          applicationsCount: 1789
        }
      ];

      await Policy.create(policies);
      console.log('Policies seeded successfully.');
    }

    // 4. Seed Schemes
    const schemeCount = await Scheme.countDocuments();
    if (schemeCount === 0) {
      console.log('Seeding baseline Schemes...');
      // Fetch some policies to link
      const pmKisan = await Policy.findOne({ policyId: 'POL-2024-001' });
      const mudra = await Policy.findOne({ policyId: 'POL-2024-006' });

      await Scheme.create([
        {
          schemeId: 'SCH-2024-001',
          title: 'National Scholarship Portal – Central Sector',
          ministry: 'Ministry of Education',
          department: 'Department of Higher Education',
          category: 'Education',
          status: 'Open',
          deadline: '2026-11-30',
          benefit: '₹12,000 – ₹25,000 per year',
          applicantsCount: 456
        },
        {
          schemeId: 'SCH-2024-002',
          title: 'PM Ujjwala Yojana 2.0',
          ministry: 'Ministry of Petroleum & Natural Gas',
          department: 'LPG Subsidy Division',
          category: 'Energy',
          status: 'Open',
          deadline: '2026-03-31',
          benefit: 'Free LPG connection + refill subsidy',
          applicantsCount: 234
        },
        {
          schemeId: 'SCH-2024-003',
          title: 'Sukanya Samriddhi Yojana',
          ministry: 'Ministry of Finance',
          department: 'Department of Financial Services',
          category: 'Finance',
          status: 'Open',
          deadline: 'Ongoing',
          benefit: '8.2% annual interest + tax benefits',
          applicantsCount: 789
        },
        {
          schemeId: 'SCH-2024-004',
          title: 'National Apprenticeship Training Scheme',
          ministry: 'Ministry of Skill Development',
          department: 'Apprenticeship Division',
          category: 'Employment',
          status: 'Open',
          deadline: '2026-12-31',
          benefit: '₹7,700 – ₹14,499 monthly stipend',
          applicantsCount: 123
        }
      ]);
      console.log('Schemes seeded successfully.');
    }
    
    console.log('Database verification complete. Baseline data ready.');
  } catch (error) {
    console.error('Error seeding data:', error.message);
  }
};

module.exports = seedData;
