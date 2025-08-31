// โหลดข้อมูลจาก localStorage เมื่อหน้าเว็บเริ่ม
document.addEventListener('DOMContentLoaded', () => {
    try {
        loadHistory();
    } catch (error) {
        showAlert("เกิดข้อผิดพลาดในการโหลดหน้าเว็บ: " + error.message);
        console.error("DOM load error:", error);
    }
});

function showAlert(message) {
    let resultDiv = document.getElementById('result');
    resultDiv.innerHTML = message;
    setTimeout(() => {
        if (resultDiv.innerHTML === message) {
            resultDiv.innerHTML = '';
        }
    }, 3000);
}

function saveAndPrintBill() {
    try {
        let room = document.getElementById('room').value;
        let oldMeter = parseFloat(document.getElementById('oldMeter').value);
        let newMeter = parseFloat(document.getElementById('newMeter').value);
        let old = parseFloat(document.getElementById('old').value);

        // ตรวจสอบข้อมูล
        if (!room || room === "-- เลือกห้อง --") {
            showAlert("กรุณาเลือกห้องน้า!");
            return;
        }
        if (isNaN(oldMeter) || isNaN(newMeter) || isNaN(old)) {
            showAlert("กรุณากรอกมิเตอร์เก่า, มิเตอร์ใหม่, และยอดค้างชำระให้ถูกต้องน้า!");
            return;
        }
        if (newMeter < oldMeter) {
            showAlert("มิเตอร์ใหม่ต้องมากกว่าหรือเท่ากับมิเตอร์เก่าน้า!");
            return;
        }
        if (old < 0) {
            showAlert("ยอดค้างชำระต้องไม่ติดลบน้า!");
            return;
        }

        // สร้างวันที่และเดือนปัจจุบัน
        let today = new Date();
        let monthNames = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", 
                          "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
        let month = monthNames[today.getMonth()];
        let year = today.getFullYear() + 543;

        // ตรวจสอบบันทึกซ้ำ
        let history = JSON.parse(localStorage.getItem('meterHistory')) || [];
        let existingRecord = history.find(record => 
            record.room === room && record.month === month && record.year === year
        );
        if (existingRecord) {
            showAlert('มีบันทึกสำหรับ ${room} ในเดือน ${month} ${year} แล้วน้า! กรุณาตรวจสอบหรือลบก่อน');
            return;
        }

        let units = newMeter - oldMeter;
        let bill = units * 7;
        let total = old + bill;

        // บันทึกข้อมูลลง localStorage
        let record = {
            month: month,
            year: year,
            room: room,
            oldMeter: oldMeter,
            newMeter: newMeter,
            units: units,
            bill: bill,
            old: old,
            total: total
        };
        history.push(record);
        localStorage.setItem('meterHistory', JSON.stringify(history));

        // อัปเดตตารางประวัติ
        loadHistory();

        // สร้างหน้า print
        let printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
            <head>
                <title>ใบค่าไฟ</title>
                <style>
                    body { font-family: Arial; text-align: center; }
                    h2 { font-size: 24px; color: navy; }
                    p { font-size: 18px; margin: 10px; }
                    button { padding: 10px 20px; margin-top: 20px; }
                </style>
            </head>
            <body>
                <h2>ค่าไฟ เดือน${month} ${year}</h2>
                <p>ห้อง: ${room}</p>
                <p>เลขมิเตอร์เก่า: ${oldMeter}</p>
                <p>เลขมิเตอร์ใหม่: ${newMeter}</p>
                <p>จำนวนหน่วยที่ใช้: ${units}</p>
                <p>ค่าไฟ (หน่วย x 7): ${bill} บาท</p>
                <p>ค้างชำระ: ${old} บาท</p>
                <p>รวมทั้งสิ้น: ${total} บาท</p>
                <button onclick="window.print()">พิมพ์</button>
            </body>
            </html>
        `);
        printWindow.document.close();

        // ล้างฟอร์ม
        document.getElementById('room').value = '';
        document.getElementById('oldMeter').value = '';
        document.getElementById('newMeter').value = '';
        document.getElementById('old').value = '0';
        showAlert("บันทึกและพิมพ์เรียบร้อยน้า!");
    } catch (error) {
        showAlert("เกิดข้อผิดพลาดในการบันทึก: " + error.message);
        console.error("Save error:", error);
    }
}

function loadHistory() {
    try {
        let historyBody = document.getElementById('historyBody');
        let sortBy = document.getElementById('sortBy').value;
        let history = JSON.parse(localStorage.getItem('meterHistory')) || [];

        const monthOrder = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", 
                            "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];

        history.sort((a, b) => {
            if (sortBy === 'room') {
                const roomA = parseInt(a.room.split(' ')[0]);
                const roomB = parseInt(b.room.split(' ')[0]);
                return roomA - roomB;
            } else if (sortBy === 'month') {
                if (a.year !== b.year) {
                    return a.year - b.year;
                }
                if (monthOrder.indexOf(a.month) !== monthOrder.indexOf(b.month)) {
                    return monthOrder.indexOf(a.month) - monthOrder.indexOf(b.month);
                }
                const roomA = parseInt(a.room.split(' ')[0]);
                const roomB = parseInt(b.room.split(' ')[0]);
                return roomA - roomB;
            } else if (sortBy === 'bill') {
                return b.bill - a.bill;
            }
        });

        historyBody.innerHTML = '';
        history.forEach((record, index) => {
            let row = document.createElement('tr');
            row.innerHTML = `
                <td>${record.month}</td>
                <td>${record.year}</td>
                <td>${record.room}</td>
                <td>${record.oldMeter}</td>
                <td>${record.newMeter}</td>
                <td>${record.units}</td>
                <td>${record.bill}</td>
                <td>${record.old || 0}</td>
                <td>${record.total || record.bill}</td>
                <td><button class="delete-btn" onclick="deleteRecord(${index})">ลบ</button></td>
            `;
            historyBody.appendChild(row);
        });
    } catch (error) {
        showAlert("เกิดข้อผิดพลาดในการโหลดประวัติ: " + error.message);
        console.error("Load history error:", error);
    }
}

function clearHistory() {
    try {
        if (confirm("แน่ใจนะคะว่าอยากลบประวัติทั้งหมด? ข้อมูลจะหายหมดเลยน้า!")) {
            localStorage.removeItem('meterHistory');
            loadHistory();
            showAlert("ลบประวัติทั้งหมดเรียบร้อยน้า!");
        }
    } catch (error) {
        showAlert("เกิดข้อผิดพลาดในการลบประวัติ: " + error.message);
        console.error("Clear history error:", error);
    }
}

function loadLastMeter() {
    try {
        let room = document.getElementById('room').value;
        let oldMeterInput = document.getElementById('oldMeter');
        let newMeterInput = document.getElementById('newMeter');

        oldMeterInput.value = '';
        newMeterInput.value = '';

        if (!room || room === "-- เลือกห้อง --") {
            showAlert("กรุณาเลือกห้องน้า!");
            return;
        }

        let history = JSON.parse(localStorage.getItem('meterHistory')) || [];
        let roomHistory = history.filter(record => record.room === room);

        if (roomHistory.length === 0) {
            showAlert('ไม่มีประวัติสำหรับ ${room} น้า! กรุณากรอกเลขมิเตอร์ใหม่');
            return;
        }

        const monthOrder = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", 
                            "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
        let latestRecord = roomHistory.sort((a, b) => {
            if (a.year !== b.year) {
                return b.year - a.year;
            }
            return monthOrder.indexOf(b.month) - monthOrder.indexOf(a.month);
        })[0];

        oldMeterInput.value = latestRecord.newMeter;
        newMeterInput.value = '';
        showAlert('ดึงเลขมิเตอร์ครั้งล่าสุดของ ${room} เรียบร้อยน้า!');
    } catch (error) {
        showAlert("เกิดข้อผิดพลาดในการดึงมิเตอร์: " + error.message);
        console.error("Load last meter error:", error);
    }
}

function deleteRecord(index) {
    try {
        let history = JSON.parse(localStorage.getItem('meterHistory')) || [];
        if (index < 0 || index >= history.length) {
            showAlert("ไม่พบรายการที่ต้องการลบน้า!");
            return;
        }

        let record = history[index];
        if (confirm('แน่ใจนะคะว่าอยากลบรายการของ ${record.room} เดือน ${record.month} ${record.year}? ข้อมูลจะหายนะคะ!')) {
            history.splice(index, 1);
            localStorage.setItem('meterHistory', JSON.stringify(history));
            loadHistory();
            showAlert('ลบรายการของ ${record.room} เดือน ${record.month} ${record.year} เรียบร้อยน้า!');
        }
    } catch (error) {
        showAlert("เกิดข้อผิดพลาดในการลบรายการ: " + error.message);
        console.error("Delete record error:", error);
    }
}

function exportHistory() {
    try {
        let history = JSON.parse(localStorage.getItem('meterHistory')) || [];
        if (!Array.isArray(history) || history.length === 0) {
            showAlert("ไม่มีประวัติให้ดาวน์โหลดน้า!");
            return;
        }
        let dataStr = JSON.stringify(history, null, 2);
        let blob = new Blob([dataStr], { type: 'application/json' });
        let url = URL.createObjectURL(blob);
        let a = document.createElement('a');
        a.href = url;
        a.download = 'meterHistory.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showAlert("ดาวน์โหลดประวัติเรียบร้อยน้า!");
    } catch (error) {
        showAlert("เกิดข้อผิดพลาดในการดาวน์โหลด: " + error.message);
        console.error("Export error:", error);
    }
}

function importHistory(event) {
    try {
        let file = event.target.files[0];
        if (!file) {
            showAlert("กรุณาเลือกไฟล์ JSON น้า!");
            return;
        }
        let reader = new FileReader();
        reader.onload = function(e) {
            try {
                let importedHistory = JSON.parse(e.target.result);
                if (!Array.isArray(importedHistory)) {
                    showAlert("ไฟล์ JSON ไม่ถูกต้องน้า! ต้องเป็น array ของประวัติ");
                    return;
                }
                // ตรวจสอบโครงสร้างข้อมูล
                let invalidRecords = importedHistory.filter(record => 
                    !record.room || !record.month || !record.year || 
                    isNaN(record.oldMeter) || isNaN(record.newMeter) || 
                    isNaN(record.units) || isNaN(record.bill) || 
                    isNaN(record.old) || isNaN(record.total)
                );
                if (invalidRecords.length > 0) {
                    showAlert("พบข้อมูลไม่ถูกต้องในไฟล์ JSON น้า! ตรวจสอบโครงสร้างข้อมูล");
                    return;
                }
                // ตรวจสอบบันทึกซ้ำ
                let existingHistory = JSON.parse(localStorage.getItem('meterHistory')) || [];
                let duplicates = importedHistory.filter(imported => 
                    existingHistory.some(existing => 
                        existing.room === imported.room && 
                        existing.month === imported.month && 
                        existing.year === imported.year
                    )
                );
                if (duplicates.length > 0) {
                    let duplicateMsg = duplicates.map('d => ${d.room} เดือน ${d.month} ${d.year}').join(', ');
                    showAlert('พบบันทึกซ้ำ: ${duplicateMsg} กรุณาลบรายการซ้ำก่อนนำเข้าน้า!');
                    return;
                }
                // รวมข้อมูลใหม่กับข้อมูลเดิม
                let newHistory = [...existingHistory, ...importedHistory];
                localStorage.setItem('meterHistory', JSON.stringify(newHistory));
                loadHistory();
                showAlert("นำเข้าประวัติเรียบร้อยน้า!");
            } catch (error) {
                showAlert("เกิดข้อผิดพลาดในการนำเข้า: " + error.message);
                console.error("Import error:", error);
            }
        };
        reader.readAsText(file);
    } catch (error) {
        showAlert("เกิดข้อผิดพลาดในการนำเข้า: " + error.message);
        console.error("Import error:", error);
    }
}