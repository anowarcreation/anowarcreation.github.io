(function () {
  'use strict';

  window.AC_CATEGORIES = [
    { id: 'all', label: 'All Services', icon: '⚡' },
    { id: 'student', label: 'Student & SNU Print', icon: '🎓' },
    { id: 'voter', label: 'Voter ID Services', icon: '🗳️' },
    { id: 'pan', label: 'PAN Card Services', icon: '🪪' },
    { id: 'aadhaar', label: 'Aadhaar & PVC Card', icon: '🆔' },
    { id: 'rto', label: 'Driving & RTO', icon: '🚗' },
    { id: 'health', label: 'Health & Farmer ID', icon: '🏥' },
    { id: 'utility', label: 'Banking & Utility', icon: '🏛️' },
    { id: 'certificates', label: 'Certificates & Support', icon: '📜' }
  ];

  window.AC_MASTER_SERVICES = [
    // Student & SNU Print
    {
      service_key: 'front-page-maker',
      category: 'student',
      icon: '🎨',
      name: 'Assignment Front Page Maker',
      subtitle: 'SNU Curved-Arc & 14 Frames',
      description: 'Generate print-ready A4 university assignment covers with curved-arc Word layout or 14 original frames.',
      price: 0,
      price_unit: 'per page',
      accent: 'cyan',
      is_active: true,
      dedicated_url: '../services/front-page/index.html',
      public_url: 'services/front-page/index.html'
    },
    {
      service_key: 'pdf-print',
      category: 'student',
      icon: '🖨️',
      name: 'PDF Print (SNU Delivery)',
      subtitle: 'Auto Page Count • B&W / Colour',
      description: 'Exclusively for Sister Nivedita University students. Auto page count, B&W or Colour, UPI/COD.',
      price: 5,
      price_unit: 'per page',
      price_details: { bw_price: 5, color_price: 10 },
      accent: 'emerald',
      is_active: true,
      dedicated_url: '../services/pdf-print/index.html',
      public_url: 'services/pdf-print/index.html'
    },
    {
      service_key: 'scholarship',
      category: 'student',
      icon: '🎓',
      name: 'Scholarship (SVMCM / NSP)',
      subtitle: 'SVMCM, NSP-WB & Aikyashree',
      description: 'New application and renewal support for SVMCM, NSP-WB, and Aikyashree scholarships.',
      price: 0,
      price_unit: 'per application',
      accent: 'amber',
      is_active: true,
      dedicated_url: '../services/scholarship/index.html',
      public_url: 'services/scholarship/index.html'
    },

    // Voter ID Services
    {
      service_key: 'voter-pdf',
      category: 'voter',
      icon: '🗳️',
      name: 'Voter PDF',
      subtitle: 'Without OTP • Instant Request',
      description: 'Download digital Voter ID (e-EPIC) PDF without OTP hassle using EPIC number.',
      price: 0,
      price_unit: 'per service',
      accent: 'cyan',
      is_active: true,
      dedicated_url: '../services/voter/index.html?mode=Voter+Card+PDF',
      public_url: 'services/voter/index.html?mode=Voter+Card+PDF'
    },
    {
      service_key: 'voter-mobile-link',
      category: 'voter',
      icon: '📱',
      name: 'Voter Mobile Link',
      subtitle: 'Without OTP • Form-8 Update',
      description: 'Link or update your mobile number in your Voter EPIC card quickly.',
      price: 0,
      price_unit: 'per service',
      accent: 'blue',
      is_active: true,
      dedicated_url: '../services/voter/index.html?mode=Voter+Mobile+Link',
      public_url: 'services/voter/index.html?mode=Voter+Mobile+Link'
    },
    {
      service_key: 'emergency-voter-link',
      category: 'voter',
      icon: '🚨',
      name: 'Emergency Voter Link',
      subtitle: 'OTP Based Manual Process',
      description: 'Priority urgent mobile number linking in Voter ID with OTP verification.',
      price: 0,
      price_unit: 'per service',
      accent: 'pink',
      is_active: true,
      dedicated_url: '../services/voter/index.html?mode=Emergency+Voter+Link',
      public_url: 'services/voter/index.html?mode=Emergency+Voter+Link'
    },
    {
      service_key: 'voter-status',
      category: 'voter',
      icon: '🔎',
      name: 'Voter Status Check',
      subtitle: 'Instant Application Status',
      description: 'Track your Form 6, Form 7, or Form 8 Voter application reference status.',
      price: 0,
      price_unit: 'per service',
      accent: 'emerald',
      is_active: true,
      dedicated_url: '../services/voter/index.html?mode=Voter+Status+Check',
      public_url: 'services/voter/index.html?mode=Voter+Status+Check'
    },
    {
      service_key: 'voter-new-correction',
      category: 'voter',
      icon: '✏️',
      name: 'New Voter & Correction',
      subtitle: 'Name, DOB, Address, Photo',
      description: 'Apply for a new Voter ID card or correct existing name, DOB, photo, or address details.',
      price: 0,
      price_unit: 'per application',
      accent: 'violet',
      is_active: true,
      dedicated_url: '../services/voter/index.html?mode=Voter+Card+Correction',
      public_url: 'services/voter/index.html?mode=Voter+Card+Correction'
    },

    // PAN Card Services
    {
      service_key: 'pan-card-services',
      category: 'pan',
      icon: '🪪',
      name: 'New PAN & PAN Correction',
      subtitle: 'NSDL / UTI Portal Support',
      description: 'Apply for a fresh PAN card or update Name, Father Name, DOB, Photo & Signature.',
      price: 0,
      price_unit: 'per application',
      accent: 'blue',
      is_active: true,
      dedicated_url: '../services/pan/index.html',
      public_url: 'services/pan/index.html'
    },
    {
      service_key: 'pan-details',
      category: 'pan',
      icon: '📋',
      name: 'PAN Details & Status Check',
      subtitle: 'Instant Verification',
      description: 'Verify PAN card details or check NSDL / UTI acknowledgement status.',
      price: 0,
      price_unit: 'per service',
      accent: 'cyan',
      is_active: true,
      dedicated_url: '../services/pan/index.html?mode=PAN+Status+Check',
      public_url: 'services/pan/index.html?mode=PAN+Status+Check'
    },
    {
      service_key: 'pan-pdf',
      category: 'pan',
      icon: '📄',
      name: 'e-PAN PDF Download',
      subtitle: 'Instant PDF Assistance',
      description: 'Retrieve and download your official digital e-PAN PDF copy.',
      price: 0,
      price_unit: 'per service',
      accent: 'emerald',
      is_active: true,
      dedicated_url: '../services/pan/index.html?mode=PAN+PDF',
      public_url: 'services/pan/index.html?mode=PAN+PDF'
    },
    {
      service_key: 'aadhaar-to-pan',
      category: 'pan',
      icon: '🔍',
      name: 'Aadhaar to PAN Finder',
      subtitle: 'Instant Fetch by Aadhaar',
      description: 'Find your forgotten or lost PAN number using your 12-digit Aadhaar number.',
      price: 0,
      price_unit: 'per service',
      accent: 'amber',
      is_active: true,
      dedicated_url: '../services/pan/index.html?mode=Aadhaar+to+PAN+Finder',
      public_url: 'services/pan/index.html?mode=Aadhaar+to+PAN+Finder'
    },
    {
      service_key: 'pan-aadhaar-link',
      category: 'pan',
      icon: '🔗',
      name: 'PAN to Aadhaar Link',
      subtitle: 'Status & Linking Support',
      description: 'Check PAN–Aadhaar link status or submit request to link PAN with Aadhaar.',
      price: 0,
      price_unit: 'per service',
      accent: 'violet',
      is_active: true,
      dedicated_url: '../services/pan/index.html?mode=PAN+to+Aadhaar+Link',
      public_url: 'services/pan/index.html?mode=PAN+to+Aadhaar+Link'
    },

    // Aadhaar & PVC Card
    {
      service_key: 'smart-pvc-card',
      category: 'aadhaar',
      icon: '💳',
      name: 'Smart PVC Card',
      subtitle: 'Order & Live Track',
      description: 'High-durability thermal PVC card printing for Aadhaar, Voter, PAN, DL, RC or ABHA.',
      price: 50,
      price_unit: 'per card',
      accent: 'cyan',
      is_active: true,
      fields: [
        { id: 'cardType', label: 'Card Type *', type: 'select', options: ['Aadhaar PVC Card', 'Voter EPIC PVC Card', 'PAN PVC Card', 'Driving Licence PVC', 'Vehicle RC PVC', 'ABHA Health PVC'] },
        { id: 'docNumber', label: 'Document / ID Number *', placeholder: 'Enter Aadhaar / EPIC / PAN / DL number' },
        { id: 'deliveryAddr', label: 'Delivery Address / Pickup Point *', placeholder: 'Enter delivery address or SNU pickup' }
      ]
    },
    {
      service_key: 'aadhaar-color-pdf',
      category: 'aadhaar',
      icon: '🎨',
      name: 'Aadhaar Color PDF',
      subtitle: 'Convert to Print-Ready Color PDF',
      description: 'Get a clean, properly cropped, high-resolution color Aadhaar PDF ready for printing.',
      price: 0,
      price_unit: 'per service',
      accent: 'pink',
      is_active: true,
      fields: [
        { id: 'aadhaarNo', label: 'Aadhaar / VID Number *', placeholder: '12-digit Aadhaar number' },
        { id: 'notes', label: 'Additional Instructions', placeholder: 'Any specific formatting requirement' }
      ]
    },
    {
      service_key: 'enrollment-aadhaar-pdf',
      category: 'aadhaar',
      icon: '📑',
      name: 'Enrollment to Aadhaar PDF',
      subtitle: 'Upload Slip & Download PDF',
      description: 'Retrieve generated Aadhaar PDF using your 28-digit Enrollment ID (EID) & timestamp.',
      price: 0,
      price_unit: 'per service',
      accent: 'blue',
      is_active: true,
      fields: [
        { id: 'eidNo', label: '28-Digit Enrollment ID (EID) *', placeholder: '14-digit EID + Date & Time' },
        { id: 'pinCode', label: 'Area PIN Code *', placeholder: 'e.g. 731220' }
      ]
    },
    {
      service_key: 'eid-to-aadhaar',
      category: 'aadhaar',
      icon: '🧭',
      name: 'EID to Aadhaar Number',
      subtitle: 'Find Missing Aadhaar',
      description: 'Locate your Aadhaar number from your enrollment slip details.',
      price: 0,
      price_unit: 'per service',
      accent: 'emerald',
      is_active: true,
      fields: [
        { id: 'eidNo', label: 'Enrollment ID (EID) *', placeholder: 'Enter EID number' },
        { id: 'dob', label: 'Date of Birth', placeholder: 'DD/MM/YYYY' }
      ]
    },
    {
      service_key: 'aadhaar-by-pan',
      category: 'aadhaar',
      icon: '🆔',
      name: 'Aadhaar Number Find by PAN',
      subtitle: 'Get Full Aadhaar No.',
      description: 'Retrieve linked Aadhaar number details using your PAN card.',
      price: 0,
      price_unit: 'per service',
      accent: 'amber',
      is_active: true,
      fields: [
        { id: 'panNo', label: 'PAN Card Number *', placeholder: 'ABCDE1234F' },
        { id: 'dob', label: 'Date of Birth *', placeholder: 'DD/MM/YYYY' }
      ]
    },
    {
      service_key: 'pdf-signature-validate',
      category: 'aadhaar',
      icon: '✅',
      name: 'PDF Signature Validate',
      subtitle: 'Aadhaar / PAN Green Tick Verify',
      description: 'Validate digital signature (Green Tick) on e-Aadhaar, e-PAN, or certificates.',
      price: 0,
      price_unit: 'per document',
      accent: 'emerald',
      is_active: true,
      fields: [
        { id: 'docType', label: 'Document Type *', type: 'select', options: ['e-Aadhaar PDF', 'e-PAN PDF', 'Caste / Income Certificate', 'Other Government PDF'] },
        { id: 'docPass', label: 'PDF Password (if protected)', placeholder: 'e.g. First 4 letters of Name + Birth Year' }
      ]
    },

    // Driving & RTO
    {
      service_key: 'dl-pdf',
      category: 'rto',
      icon: '🚗',
      name: 'DL PDF Download',
      subtitle: 'Without OTP • Original DL PDF',
      description: 'Download digital Driving Licence PDF using DL number and Date of Birth — No OTP required.',
      price: 0,
      price_unit: 'per service',
      accent: 'cyan',
      is_active: true,
      dedicated_url: '../services/dl/index.html',
      public_url: 'services/dl/index.html'
    },
    {
      service_key: 'rc-pdf',
      category: 'rto',
      icon: '🚘',
      name: 'RC PDF Download',
      subtitle: 'Without OTP • Original RC PDF',
      description: 'Download Vehicle Registration Certificate (RC) PDF using Vehicle Number — No OTP required.',
      price: 0,
      price_unit: 'per service',
      accent: 'blue',
      is_active: true,
      dedicated_url: '../services/rc/index.html',
      public_url: 'services/rc/index.html'
    },
    {
      service_key: 'learner-license',
      category: 'rto',
      icon: '🛵',
      name: 'Learner License Test',
      subtitle: 'LL Application & Slot Support',
      description: 'New Learner Licence online application, slot booking & test guidance.',
      price: 0,
      price_unit: 'per application',
      accent: 'violet',
      is_active: true,
      fields: [
        { id: 'llAppNo', label: 'Application Number (if already applied)', placeholder: 'Leave blank for new LL apply' },
        { id: 'rtoName', label: 'RTO Office / District *', placeholder: 'e.g. Rampurhat WB-46 / Barasat' },
        { id: 'vehicleClass', label: 'Vehicle Class *', type: 'select', options: ['MCWG (Gear Bike)', 'MCWOG (Scooty)', 'LMV (Car)', 'MCWG + LMV'] }
      ]
    },
    {
      service_key: 'vehicle-challan',
      category: 'rto',
      icon: '🚔',
      name: 'Vehicle Challan Details',
      subtitle: 'Instant Traffic Challan Check',
      description: 'Check pending e-Challan details and fine status for any bike or car.',
      price: 0,
      price_unit: 'per check',
      accent: 'pink',
      is_active: true,
      fields: [
        { id: 'vehNo', label: 'Vehicle Registration Number *', placeholder: 'e.g. WB46A1234' },
        { id: 'chassisLast5', label: 'Chassis / Engine Last 5 Digits', placeholder: 'Optional' }
      ]
    },
    {
      service_key: 'puc-certificate',
      category: 'rto',
      icon: '🌿',
      name: 'PUC Certificate',
      subtitle: 'Apply / Renewal Assistance',
      description: 'Pollution Under Control (PUC) certificate status check and renewal assistance.',
      price: 0,
      price_unit: 'per service',
      accent: 'emerald',
      is_active: true,
      fields: [
        { id: 'vehNo', label: 'Vehicle Registration Number *', placeholder: 'e.g. WB46A1234' },
        { id: 'fuelType', label: 'Fuel Type *', type: 'select', options: ['Petrol', 'Diesel', 'CNG / Electric'] }
      ]
    },

    // Health & Farmer ID
    {
      service_key: 'abha-card',
      category: 'health',
      icon: '🏥',
      name: 'ABHA Card Download',
      subtitle: 'Ayushman Bharat Health ID',
      description: 'Create or download your 14-digit Ayushman Bharat Health Account (ABHA) card.',
      price: 0,
      price_unit: 'per card',
      accent: 'cyan',
      is_active: true,
      fields: [
        { id: 'abhaNo', label: 'ABHA Number / Aadhaar Number *', placeholder: 'Enter ABHA or Aadhaar number' },
        { id: 'dob', label: 'Date of Birth', placeholder: 'DD/MM/YYYY' }
      ]
    },
    {
      service_key: 'ayushman-operator',
      category: 'health',
      icon: '🩺',
      name: 'Ayushman Operator ID',
      subtitle: 'Apply Online Assistance',
      description: 'Guidance and registration support for Ayushman Bharat BIS Operator ID.',
      price: 0,
      price_unit: 'per application',
      accent: 'violet',
      is_active: true,
      fields: [
        { id: 'aadhaarNo', label: 'Applicant Aadhaar Number *', placeholder: '12-digit Aadhaar' },
        { id: 'stateDist', label: 'State & District *', placeholder: 'e.g. West Bengal, Birbhum' }
      ]
    },
    {
      service_key: 'agri-stack-farmer',
      category: 'health',
      icon: '🌾',
      name: 'Agri Stack Farmer PDF',
      subtitle: 'Instant Farmer ID PDF',
      description: 'Generate and download your Agri Stack Farmer Registry ID card PDF.',
      price: 0,
      price_unit: 'per service',
      accent: 'emerald',
      is_active: true,
      fields: [
        { id: 'farmerId', label: 'Farmer ID / Aadhaar Number *', placeholder: 'Enter Farmer ID or Aadhaar' },
        { id: 'village', label: 'Village / Block *', placeholder: 'e.g. Nalhati-II, Birbhum' }
      ]
    },
    {
      service_key: 'agri-farmer-status',
      category: 'health',
      icon: '🚜',
      name: 'Agri Farmer Status',
      subtitle: 'PM-Kisan & Farmer Registry Status',
      description: 'Check PM-Kisan / Krishak Bandhu / Agri Stack enrollment status.',
      price: 0,
      price_unit: 'per check',
      accent: 'amber',
      is_active: true,
      fields: [
        { id: 'regNo', label: 'Registration / Aadhaar Number *', placeholder: 'Enter registration or Aadhaar number' }
      ]
    },

    // Banking & Utility
    {
      service_key: 'npci-status',
      category: 'utility',
      icon: '🏦',
      name: 'NPCI Status Check',
      subtitle: 'Aadhaar Bank Seeding Check',
      description: 'Check which bank account is currently seeded with NPCI / DBT for scholarships & subsidies.',
      price: 0,
      price_unit: 'per check',
      accent: 'blue',
      is_active: true,
      fields: [
        { id: 'aadhaarNo', label: 'Aadhaar Number *', placeholder: '12-digit Aadhaar number' },
        { id: 'bankName', label: 'Expected Bank Name', placeholder: 'e.g. SBI / PNB / Bank of Baroda' }
      ]
    },
    {
      service_key: 'lpg-gas-details',
      category: 'utility',
      icon: '🔥',
      name: 'LPG Gas Details',
      subtitle: 'Fetch via Mobile No.',
      description: 'Check Indane, HP, or Bharat Gas consumer ID, subsidy status & distributor details.',
      price: 0,
      price_unit: 'per check',
      accent: 'amber',
      is_active: true,
      fields: [
        { id: 'provider', label: 'Gas Provider *', type: 'select', options: ['Indane Gas', 'HP Gas', 'Bharat Gas'] },
        { id: 'lpgId', label: 'Registered Mobile or 17-Digit LPG ID *', placeholder: 'Enter mobile or LPG ID' }
      ]
    },
    {
      service_key: 'number-to-details',
      category: 'utility',
      icon: '📞',
      name: 'Number to User Details',
      subtitle: 'Telecom Circle & Lookup Support',
      description: 'Check telecom operator, circle and basic verification details for a mobile number.',
      price: 0,
      price_unit: 'per lookup',
      accent: 'pink',
      is_active: true,
      fields: [
        { id: 'targetPhone', label: 'Mobile Number to Check *', placeholder: '10-digit mobile number' }
      ]
    },

    // Certificates & Support
    {
      service_key: 'bharsha-eligibility',
      category: 'certificates',
      icon: '🏛️',
      name: 'Eligibility Cheak ( BHARSHA Prokolpo )',
      subtitle: '7-Point Check & Age Calculator (1 Jan 2027)',
      description: 'Check eligibility conditions and age (21–45 as on 1 Jan 2027) for BHARSHA Prokolpo under Government Schemes.',
      price: 0,
      price_unit: 'free check',
      accent: 'amber',
      is_active: true,
      dedicated_url: '../services/bharsha-eligibility/index.html',
      public_url: 'services/bharsha-eligibility/index.html'
    },
    {
      service_key: 'electronic-signature-validation',
      category: 'certificates',
      icon: '✍️',
      name: 'Signature Validation (Electronic)',
      subtitle: 'Income Certificate, Aadhaar & Govt PDFs',
      description: 'Validate electronic/digital signatures on Income Certificate, Aadhaar PDF & other documents with PDF password support.',
      price: 0,
      price_unit: 'per document',
      accent: 'cyan',
      is_active: true,
      dedicated_url: '../services/signature-validation/index.html',
      public_url: 'services/signature-validation/index.html'
    },
    {
      service_key: 'lms-certificate',
      category: 'certificates',
      icon: '🏅',
      name: 'LMS Certificate',
      subtitle: 'Apply & Download Certificate',
      description: 'Assistance with online LMS course completion certificate generation and download.',
      price: 0,
      price_unit: 'per certificate',
      accent: 'cyan',
      is_active: true,
      fields: [
        { id: 'courseName', label: 'Course / Program Name *', placeholder: 'Enter course title' },
        { id: 'regId', label: 'Candidate / Roll ID *', placeholder: 'Enter registration ID' }
      ]
    },
    {
      service_key: 'digital-support',
      category: 'certificates',
      icon: '🛠️',
      name: 'Computer & Digital Support',
      subtitle: 'Online Forms & Document Help',
      description: 'Custom online form fill-up, document resizing, photo/signature editing & portal help.',
      price: 0,
      price_unit: 'per service',
      accent: 'violet',
      is_active: true,
      fields: [
        { id: 'taskTitle', label: 'What help do you need? *', placeholder: 'e.g. Exam form fillup / Photo resize' },
        { id: 'taskDetails', label: 'Full Details *', placeholder: 'Describe your requirement clearly' }
      ]
    },
    {
      service_key: 'govt-schemes',
      category: 'certificates',
      icon: '🏛️',
      name: 'Government Schemes',
      subtitle: 'State & Central Scheme Help',
      description: 'Guidance and online application support for West Bengal & Central welfare schemes.',
      price: 0,
      price_unit: 'per application',
      accent: 'emerald',
      is_active: true,
      fields: [
        { id: 'schemeName', label: 'Scheme Name *', placeholder: 'e.g. Lakshmir Bhandar / Swasthya Sathi / Kanyashree' },
        { id: 'details', label: 'Applicant Details *', placeholder: 'Enter address, district & query' }
      ]
    }
  ];

  // Merge live Supabase portal_services rows with AC_MASTER_SERVICES
  window.getMergedServices = async function () {
    const base = window.AC_MASTER_SERVICES.map(s => ({ ...s }));
    const c = window.supabaseClient;
    if (!c) return base;
    try {
      const { data, error } = await c.from('portal_services').select('*').order('sort_order', { ascending: true });
      if (error || !data) return base;

      const byKey = new Map(data.map(r => [r.service_key, r]));
      const merged = base.map(item => {
        const dbRow = byKey.get(item.service_key);
        if (!dbRow) return item;
        byKey.delete(item.service_key);
        return {
          ...item,
          name: dbRow.name || item.name,
          description: dbRow.description || item.description,
          icon: dbRow.icon || item.icon,
          price: dbRow.price !== undefined ? Number(dbRow.price) : item.price,
          price_unit: dbRow.price_unit || item.price_unit,
          price_details: dbRow.price_details || item.price_details || {},
          is_active: dbRow.is_active !== undefined ? !!dbRow.is_active : item.is_active,
          category: (dbRow.price_details && dbRow.price_details.category) || item.category,
          subtitle: (dbRow.price_details && dbRow.price_details.subtitle) || item.subtitle,
          accent: (dbRow.price_details && dbRow.price_details.accent) || item.accent
        };
      });

      // Append any custom services created by Admin
      byKey.forEach(dbRow => {
        const d = dbRow.price_details || {};
        merged.push({
          service_key: dbRow.service_key,
          category: d.category || 'certificates',
          icon: dbRow.icon || '🛠️',
          name: dbRow.name,
          subtitle: d.subtitle || 'Custom Portal Service',
          description: dbRow.description || 'Service managed by Anowar Creation Admin.',
          price: Number(dbRow.price) || 0,
          price_unit: dbRow.price_unit || 'per service',
          price_details: d,
          accent: d.accent || 'cyan',
          is_active: dbRow.is_active !== undefined ? !!dbRow.is_active : true,
          is_custom: true
        });
      });

      let delKeys = [];
      try { delKeys = JSON.parse(localStorage.getItem('ac_deleted_srv_keys') || '[]'); } catch (_) {}
      return merged.filter(item => !delKeys.includes(item.service_key));
    } catch (_) {
      return base;
    }
  };
})();
