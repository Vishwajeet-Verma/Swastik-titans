import Papa from 'papaparse';

/**
 * Export students data array to CSV and trigger browser download
 */
export const exportStudentsToCsv = (students, filename = 'swastik_titans_students_report.csv') => {
  if (!students || !students.length) return;

  const exportData = students.map(s => ({
    'Student ID': s.id,
    'Name': s.name,
    'Course': s.course,
    'Year': s.year,
    'Email': s.email,
    'Phone': s.phone,
    'Total Fee (INR)': s.totalFee,
    'Paid Amount (INR)': s.paidAmount,
    'Pending Amount (INR)': s.pendingAmount,
    'Due Date': s.dueDate,
    'Payment Status': s.status,
    'Risk Score': s.riskScore,
    'Risk Tier': s.riskTier,
    'Previous Late Payments': s.previousLatePayments,
    'Reminders Sent': s.remindersSentCount || 0,
    'Last Reminder Date': s.lastReminderDate || '—'
  }));

  const csv = Papa.unparse(exportData);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Parse uploaded CSV file into student objects
 */
export const parseCsvFile = (file) => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (results) => {
        try {
          const parsedStudents = results.data.map((row, idx) => {
            const totalFee = Number(row['Total Fee'] || row['Total Fee (INR)'] || row['TotalFee'] || row['totalFee'] || 60000);
            const paidAmount = Number(row['Paid'] || row['Paid Amount'] || row['Paid Amount (INR)'] || row['paidAmount'] || 0);
            const pendingAmount = Math.max(0, totalFee - paidAmount);
            const dueDate = row['Due Date'] || row['dueDate'] || '2026-08-20';
            const name = row['Name'] || row['Student Name'] || `Student ${idx + 1}`;
            const id = row['Student ID'] || row['ID'] || `STU${String(idx + 100).padStart(3, '0')}`;
            const course = row['Course'] || row['Department'] || 'BCA';
            const year = row['Year'] || '2nd Year';
            const previousLatePayments = Number(row['Previous Late Payments'] || row['LateCount'] || 0);

            return {
              id,
              name,
              course,
              year,
              email: row['Email'] || `${name.toLowerCase().replace(/\s+/g, '.')}@college.edu`,
              phone: row['Phone'] || '+91 98765 43210',
              totalFee,
              paidAmount,
              pendingAmount,
              dueDate,
              previousLatePayments,
              remindersIgnored: Number(row['Reminders Ignored'] || 0),
              status: pendingAmount === 0 ? 'Paid' : (new Date(dueDate) < new Date('2026-08-15') ? 'Overdue' : 'Due Soon'),
              riskScore: 50, // will be auto-recalculated by context
              riskTier: 'Medium',
              paymentHistory: [
                ...(paidAmount > 0 ? [{
                  id: `TXN-${id}-1`,
                  date: '2026-01-15',
                  amount: paidAmount,
                  mode: 'Online UPI',
                  status: 'Success',
                  refNo: `UPI${Math.floor(100000000 + Math.random() * 900000000)}`
                }] : [])
              ]
            };
          });

          resolve(parsedStudents);
        } catch (err) {
          reject(err);
        }
      },
      error: (error) => {
        reject(error);
      }
    });
  });
};

/**
 * Generate Sample Template CSV download
 */
export const downloadSampleCsvTemplate = () => {
  const sampleData = [
    {
      'Student ID': 'STU801',
      'Name': 'Aarav Mehta',
      'Course': 'B.Tech',
      'Year': '3rd Year',
      'Email': 'aarav.mehta@college.edu',
      'Phone': '+91 98111 22334',
      'Total Fee': 80000,
      'Paid': 40000,
      'Due Date': '2026-08-25',
      'Previous Late Payments': 1,
      'Reminders Ignored': 0
    },
    {
      'Student ID': 'STU802',
      'Name': 'Ananya Roy',
      'Course': 'BCA',
      'Year': '2nd Year',
      'Email': 'ananya.roy@college.edu',
      'Phone': '+91 98222 33445',
      'Total Fee': 60000,
      'Paid': 20000,
      'Due Date': '2026-08-10',
      'Previous Late Payments': 2,
      'Reminders Ignored': 1
    },
    {
      'Student ID': 'STU803',
      'Name': 'Kabir Deshmukh',
      'Course': 'MBA',
      'Year': '1st Year',
      'Email': 'kabir.d@college.edu',
      'Phone': '+91 98333 44556',
      'Total Fee': 120000,
      'Paid': 120000,
      'Due Date': '2026-08-01',
      'Previous Late Payments': 0,
      'Reminders Ignored': 0
    }
  ];

  const csv = Papa.unparse(sampleData);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', 'swastik_titans_sample_template.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
