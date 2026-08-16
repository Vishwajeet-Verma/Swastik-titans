/**
 * Balanced Dataset for Swastik Titans.
 * 10 students with total fee pool of ~₹7.0 - 7.5 Lakhs (averaging ₹45k - ₹85k per semester)
 */

export const INITIAL_STUDENTS_DATA = [
  {
    id: 'STU001',
    name: 'Aarav Sharma',
    course: 'B.Tech CSE',
    year: '3rd Year',
    email: 'aarav.sharma@swastik.edu',
    password: 'password123',
    phone: '9876501001',
    guardianPhone: '9811101001',
    totalFee: 80000,
    paidAmount: 80000,
    pendingAmount: 0,
    dueDate: '2026-08-10',
    status: 'Paid',
    previousLatePayments: 0,
    remindersIgnored: 0,
    category: '100% Paid (Punctual)',
    notes: 'Punctual payer, zero outstanding dues, high academic standing.',
    paymentHistory: [
      {
        id: 'TXN-800011',
        date: '2026-07-20',
        amount: 40000,
        mode: 'Online UPI (GPay)',
        status: 'Success',
        refNo: 'UPI8000112345'
      },
      {
        id: 'TXN-800012',
        date: '2026-08-08',
        amount: 40000,
        mode: 'Net Banking (NEFT)',
        status: 'Success',
        refNo: 'NEFT8000129988'
      }
    ],
    remindersSent: []
  },
  {
    id: 'STU002',
    name: 'Priya Patel',
    course: 'MBA',
    year: '2nd Year',
    email: 'priya.patel@swastik.edu',
    password: 'password123',
    phone: '9876501002',
    guardianPhone: '9811101002',
    totalFee: 85000,
    paidAmount: 25000,
    pendingAmount: 60000,
    dueDate: '2026-08-01', // 15 days overdue
    status: 'Overdue',
    previousLatePayments: 3,
    remindersIgnored: 2,
    category: 'Imminent Defaulter (15 Days Overdue)',
    notes: '₹60,000 pending, 15 days overdue. 2 automated WhatsApp notices ignored.',
    paymentHistory: [
      {
        id: 'TXN-850021',
        date: '2026-06-15',
        amount: 25000,
        mode: 'Online UPI (PhonePe)',
        status: 'Success',
        refNo: 'UPI8500210011'
      }
    ],
    remindersSent: [
      {
        id: 'REM-1021',
        date: '2026-08-02',
        channel: 'WhatsApp',
        template: 'Due Date Passed Notice',
        status: 'Delivered'
      },
      {
        id: 'REM-1022',
        date: '2026-08-09',
        channel: 'SMS',
        template: 'Urgent Defaulter Warning',
        status: 'Delivered'
      }
    ]
  },
  {
    id: 'STU003',
    name: 'Rohan Gupta',
    course: 'B.Tech Mechanical',
    year: '4th Year',
    email: 'rohan.gupta@swastik.edu',
    password: 'password123',
    phone: '9876501003',
    guardianPhone: '9811101003',
    totalFee: 80000,
    paidAmount: 0,
    pendingAmount: 80000,
    dueDate: '2026-07-15', // 32 days overdue
    status: 'Overdue',
    previousLatePayments: 4,
    remindersIgnored: 4,
    category: 'Critical Defaulter (30+ Days Overdue)',
    notes: '100% tuition unpaid for over a month. Guardian escalation required immediately.',
    paymentHistory: [],
    remindersSent: [
      {
        id: 'REM-1031',
        date: '2026-07-16',
        channel: 'WhatsApp',
        template: 'Payment Reminder',
        status: 'Delivered'
      },
      {
        id: 'REM-1032',
        date: '2026-07-25',
        channel: 'SMS',
        template: 'Overdue Defaulter Notice',
        status: 'Delivered'
      },
      {
        id: 'REM-1033',
        date: '2026-08-05',
        channel: 'Email',
        template: 'Final Demand Letter',
        status: 'Delivered'
      }
    ]
  },
  {
    id: 'STU004',
    name: 'Ananya Verma',
    course: 'BCA',
    year: '2nd Year',
    email: 'ananya.verma@swastik.edu',
    password: 'password123',
    phone: '9876501004',
    guardianPhone: '9811101004',
    totalFee: 60000,
    paidAmount: 30000,
    pendingAmount: 30000,
    dueDate: '2026-08-20', // Due in 4 days
    status: 'Due Soon',
    previousLatePayments: 0,
    remindersIgnored: 0,
    category: 'Due Soon (Upcoming in 4 Days)',
    notes: '50% 1st installment paid on time. 2nd installment due in 4 days.',
    paymentHistory: [
      {
        id: 'TXN-600041',
        date: '2026-07-10',
        amount: 30000,
        mode: 'Online UPI (Paytm)',
        status: 'Success',
        refNo: 'UPI6000417733'
      }
    ],
    remindersSent: [
      {
        id: 'REM-1041',
        date: '2026-08-13',
        channel: 'WhatsApp',
        template: 'Friendly Due Soon Reminder (7 Days)',
        status: 'Delivered'
      }
    ]
  },
  {
    id: 'STU005',
    name: 'Vikram Singh',
    course: 'MCA',
    year: '1st Year',
    email: 'vikram.singh@swastik.edu',
    password: 'password123',
    phone: '9876501005',
    guardianPhone: '9811101005',
    totalFee: 75000,
    paidAmount: 45000,
    pendingAmount: 30000,
    dueDate: '2026-08-16', // Due Today
    status: 'Due Soon',
    previousLatePayments: 1,
    remindersIgnored: 0,
    category: 'Due Today (16-Aug Deadline)',
    notes: 'Due today! Automated same-day alert sent to student and guardian.',
    paymentHistory: [
      {
        id: 'TXN-750051',
        date: '2026-07-28',
        amount: 45000,
        mode: 'Credit / Debit Card',
        status: 'Success',
        refNo: 'CARD7500519922'
      }
    ],
    remindersSent: [
      {
        id: 'REM-1051',
        date: '2026-08-16',
        channel: 'WhatsApp',
        template: 'Payment Due Today Notice',
        status: 'Delivered'
      }
    ]
  },
  {
    id: 'STU006',
    name: 'Sneha Reddy',
    course: 'B.Tech ECE',
    year: '2nd Year',
    email: 'sneha.reddy@swastik.edu',
    password: 'password123',
    phone: '9876501006',
    guardianPhone: '9811101006',
    totalFee: 75000,
    paidAmount: 35000,
    pendingAmount: 40000,
    dueDate: '2026-08-23', // Due in 7 days
    status: 'Due Soon',
    previousLatePayments: 2,
    remindersIgnored: 1,
    category: 'Moderate Risk (Installment Plan)',
    notes: 'Approved 2-stage installment schedule. Has 2 previous late payment flags.',
    paymentHistory: [
      {
        id: 'TXN-750061',
        date: '2026-07-18',
        amount: 35000,
        mode: 'Online UPI (GPay)',
        status: 'Success',
        refNo: 'UPI7500614455'
      }
    ],
    remindersSent: []
  },
  {
    id: 'STU007',
    name: 'Mohit Chauhan',
    course: 'BCA',
    year: '1st Year',
    email: 'mohit.chauhan@swastik.edu',
    password: 'password123',
    phone: '9876501007',
    guardianPhone: '9811101007',
    totalFee: 60000,
    paidAmount: 15000,
    pendingAmount: 45000,
    dueDate: '2026-08-28',
    status: 'Due Soon',
    previousLatePayments: 0,
    remindersIgnored: 0,
    registeredBy: 'self',
    registeredAt: '2026-08-15T11:30:00.000Z',
    category: 'Online Self-Registered Student',
    notes: 'Self-registered online through student portal. Initial enrollment deposit cleared.',
    paymentHistory: [
      {
        id: 'TXN-600071',
        date: '2026-08-15',
        amount: 15000,
        mode: 'Online UPI',
        status: 'Success',
        refNo: 'UPI6000718822'
      }
    ],
    remindersSent: []
  },
  {
    id: 'STU008',
    name: 'Pooja Deshmukh',
    course: 'B.Sc Data Science',
    year: '2nd Year',
    email: 'pooja.deshmukh@swastik.edu',
    password: 'password123',
    phone: '9876501008',
    guardianPhone: '9811101008',
    totalFee: 50000,
    paidAmount: 35000,
    pendingAmount: 15000,
    dueDate: '2026-08-25',
    status: 'Due Soon',
    previousLatePayments: 0,
    remindersIgnored: 0,
    category: 'Merit Scholarship Beneficiary',
    notes: '30% Merit scholarship recipient. Consistent and regular payment track record.',
    paymentHistory: [
      {
        id: 'TXN-500081',
        date: '2026-07-25',
        amount: 35000,
        mode: 'Online UPI (PhonePe)',
        status: 'Success',
        refNo: 'UPI5000816677'
      }
    ],
    remindersSent: []
  },
  {
    id: 'STU009',
    name: 'Kabir Mehta',
    course: 'B.Com (Hons)',
    year: '1st Year',
    email: 'kabir.mehta@swastik.edu',
    password: 'password123',
    phone: '9876501009',
    guardianPhone: '9811101009',
    totalFee: 45000,
    paidAmount: 20000,
    pendingAmount: 25000,
    dueDate: '2026-08-22',
    status: 'Due Soon',
    previousLatePayments: 0,
    remindersIgnored: 0,
    category: 'Fresher (Admission Stage)',
    notes: 'Newly enrolled fresher student. First admission fee installment confirmed.',
    paymentHistory: [
      {
        id: 'TXN-450091',
        date: '2026-08-02',
        amount: 20000,
        mode: 'Cash Counter Deposit',
        status: 'Success',
        refNo: 'CASH4500912211'
      }
    ],
    remindersSent: []
  },
  {
    id: 'STU010',
    name: 'Tanvi Joshi',
    course: 'B.Tech IT',
    year: '3rd Year',
    email: 'tanvi.joshi@swastik.edu',
    password: 'password123',
    phone: '9876501010',
    guardianPhone: '9811101010',
    totalFee: 75000,
    paidAmount: 35000,
    pendingAmount: 40000,
    dueDate: '2026-08-11', // 5 days overdue
    status: 'Overdue',
    previousLatePayments: 3,
    remindersIgnored: 2,
    category: 'Chronic Late Payer (5 Days Overdue)',
    notes: '5 days overdue with repeat late payment history. High risk scoring.',
    paymentHistory: [
      {
        id: 'TXN-750101',
        date: '2026-07-05',
        amount: 35000,
        mode: 'Online UPI (GPay)',
        status: 'Success',
        refNo: 'UPI7501015544'
      }
    ],
    remindersSent: [
      {
        id: 'REM-1101',
        date: '2026-08-12',
        channel: 'WhatsApp',
        template: 'Due Date Elapsed Notice',
        status: 'Delivered'
      }
    ]
  }
];

export const generateInitialStudents = () => {
  return INITIAL_STUDENTS_DATA;
};
