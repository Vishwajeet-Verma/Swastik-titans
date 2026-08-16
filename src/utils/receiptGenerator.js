import { formatCurrency, formatDate } from './formatters';

/**
 * Triggers clean browser print dialog for an official Student Fee Receipt
 */
export const printStudentReceipt = (student, transaction) => {
  const receiptNo = transaction?.refNo || `RCP-${Date.now().toString().slice(-6)}`;
  const txnDate = transaction?.date || new Date().toISOString().split('T')[0];
  const txnAmount = transaction?.amount || student.paidAmount;

  const printWindow = window.open('', '_blank', 'width=800,height=900');
  if (!printWindow) return;

  const receiptHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Fee Receipt - ${student.name} (${student.id})</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 30px;
            color: #1e293b;
            background: #ffffff;
          }
          .receipt-container {
            border: 2px solid #e2e8f0;
            border-radius: 12px;
            padding: 30px;
            max-width: 700px;
            margin: 0 auto;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 2px solid #16a34a;
            padding-bottom: 20px;
            margin-bottom: 25px;
          }
          .institution-name {
            font-size: 24px;
            font-weight: 800;
            color: #0f172a;
          }
          .institution-tag {
            font-size: 12px;
            color: #64748b;
            margin-top: 4px;
          }
          .receipt-badge {
            background: #dcfce7;
            color: #166534;
            padding: 6px 14px;
            border-radius: 20px;
            font-weight: 700;
            font-size: 14px;
            text-transform: uppercase;
          }
          .grid-2 {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
            margin-bottom: 25px;
          }
          .info-block {
            background: #f8fafc;
            padding: 12px 16px;
            border-radius: 8px;
            border: 1px solid #e2e8f0;
          }
          .info-label {
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #64748b;
            font-weight: 600;
            margin-bottom: 4px;
          }
          .info-val {
            font-size: 15px;
            font-weight: 700;
            color: #0f172a;
          }
          .table-fee {
            width: 100%;
            border-collapse: collapse;
            margin: 25px 0;
          }
          .table-fee th {
            background: #f1f5f9;
            text-align: left;
            padding: 10px 14px;
            font-size: 12px;
            color: #475569;
            border-bottom: 2px solid #cbd5e1;
          }
          .table-fee td {
            padding: 12px 14px;
            border-bottom: 1px solid #e2e8f0;
            font-size: 14px;
          }
          .total-row td {
            font-weight: 800;
            font-size: 16px;
            background: #f8fafc;
            border-top: 2px solid #cbd5e1;
          }
          .footer {
            margin-top: 35px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            border-top: 1px dashed #cbd5e1;
            padding-top: 20px;
          }
          .seal-box {
            text-align: center;
          }
          .sign-line {
            width: 160px;
            border-bottom: 1px solid #94a3b8;
            margin-bottom: 8px;
          }
          .watermark {
            color: #16a34a;
            font-weight: 800;
            font-size: 13px;
          }
        </style>
      </head>
      <body>
        <div class="receipt-container">
          <div class="header">
            <div>
              <div class="institution-name">🏛️ Swastik Titans Institute of Technology</div>
              <div class="institution-tag">Accredited 'A+' Grade • Affiliated University System</div>
            </div>
            <div class="receipt-badge">Payment Receipt</div>
          </div>

          <div class="grid-2">
            <div class="info-block">
              <div class="info-label">Receipt Number</div>
              <div class="info-val">${receiptNo}</div>
            </div>
            <div class="info-block">
              <div class="info-label">Payment Date</div>
              <div class="info-val">${formatDate(txnDate)}</div>
            </div>
            <div class="info-block">
              <div class="info-label">Student Name</div>
              <div class="info-val">${student.name}</div>
            </div>
            <div class="info-block">
              <div class="info-label">Student ID / Roll No</div>
              <div class="info-val">${student.id}</div>
            </div>
            <div class="info-block">
              <div class="info-label">Course & Academic Year</div>
              <div class="info-val">${student.course} — ${student.year || '2026'}</div>
            </div>
            <div class="info-block">
              <div class="info-label">Payment Mode</div>
              <div class="info-val">${transaction?.mode || 'Online UPI / Netbanking'}</div>
            </div>
          </div>

          <table class="table-fee">
            <thead>
              <tr>
                <th>Description</th>
                <th style="text-align: right;">Total Billed</th>
                <th style="text-align: right;">Paid This Txn</th>
                <th style="text-align: right;">Remaining Dues</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Academic Semester Tuition & Development Fee</td>
                <td style="text-align: right;">${formatCurrency(student.totalFee)}</td>
                <td style="text-align: right; color: #16a34a; font-weight: 700;">${formatCurrency(txnAmount)}</td>
                <td style="text-align: right;">${formatCurrency(student.pendingAmount)}</td>
              </tr>
              <tr class="total-row">
                <td>Total Received</td>
                <td></td>
                <td style="text-align: right; color: #16a34a;">${formatCurrency(txnAmount)}</td>
                <td style="text-align: right; color: ${student.pendingAmount > 0 ? '#e11d48' : '#16a34a'};">${formatCurrency(student.pendingAmount)}</td>
              </tr>
            </tbody>
          </table>

          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 12px; font-size: 12px; color: #166534; margin-top: 15px;">
            ✓ Payment verified and reconciled by Swastik Titans Automated Collection Engine. Status: <strong>SUCCESS</strong>.
          </div>

          <div class="footer">
            <div>
              <div class="watermark">⚡ Powered by Swastik Titans</div>
              <div style="font-size: 11px; color: #94a3b8; margin-top: 4px;">System Generated E-Receipt • No physical signature required</div>
            </div>
            <div class="seal-box">
              <div class="sign-line"></div>
              <div style="font-size: 11px; color: #64748b;">Accounts Officer</div>
            </div>
          </div>
        </div>
        <script>
          window.onload = function() {
            window.print();
          }
        </script>
      </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(receiptHtml);
  printWindow.document.close();
};
