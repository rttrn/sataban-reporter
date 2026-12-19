# Automation

## Structure

```
automation/                       ← Main automation application
├── src/                          ← Application source code
│   └── config/                   ← Application 
|       ├── 24-pos.json
|       └── gpos.json
│   ├── excel/                    ← XLSX reading and data processing
│   ├── services/                 ← Coordinate application workflows
│   ├── sheets/                   ← Google Sheets integration
│   │   └── handlers/             ← Sheet-specific operations
│   ├── utils/                    ← Shared utility functions
│   └── website/                  ← Website-specific automation
│       ├── 24-pos/               ← 24-POS automation modules
│       └── gpos/                 ← GPOS automation modules
├── temp/                         ← Temporary downloaded XLSX files
├── tests/                        ← Automated tests
└── CONTEXT.md                    ← (You're here)
```

---

## Link Path

### 24-POS
(Login) [https://24-pos.com/bandon/login/log_in]
(Customer Sale) [https://24-pos.com/bandon/sale_report/customer_sale_point]
(Report Sale) [https://24-pos.com/bandon/sale_report/re_sale]
(Sale Bills) [https://24-pos.com/bandon/sale/sale_bill]
(Sale Point) [https://24-pos.com/bandon/sale_report/re_sale_point]
(Product) [https://24-pos.com/bandon/pro/pro_code]

### GPOS
(LOGIN) [https://gpos_web-1pq8t2.th.biot-apps.com/login]
(OVERVIEW) [https://gpos_web-1pq8t2.th.biot-apps.com/branch/reports_business_overview]

---

## Overview

### 24-POS
1. Login and verify success.
2. Open Customer Sale and collect data.
3. Open Report Sale and collect data.
4. Open Sale Point and collect data.
5. Open Sale Bills and check for PPV products. If found, calculate total PPV and individual product prices.
6. If PPV exists, open Product and calculate the average product price.

### GPOS
1. Login using `config/GPOS/config.json` and verify success.
---

## Sub function

### Calendar Select

1. Click the button to open the date picker.
2. Wait for the first dropdown (month) to become visible.
3. Select the month matching month in number 0-11.
4. Select the year matching year.
5. Select the day by clicking the link matching day exactly.

---

## Detail

### 24-POS
#### 1. Login and verify success
1. Navigate to the login page.
2. Wait for the page to load.
3. Fill in the **Username** textbox using `/src/config/24-pos/config.json`.
4. Fill in the **Password** textbox using `/src/config/24-pos/config.json`.
5. Click the **Login** button.
6. Verify successful login.

#### 2. Execute Customer Sale
1. Navigate to the customer sale page.
2. Wait for the page to load.
3. Select a date using the **วันที่เริ่ม** calendar.
4. Select the same date using the **วันที่สิ้นสุด** calendar.
5. Locate the exact button inside the form containing **'ช่วงวันที่ : วันที่เริ่ม วันที่สิ้นสุด'**.
6. Wait for the table to load.
7. Wait for the new popup page and download event.
8. Click the 'excel' button to export the report.


#### 3. Execute Report Sale
1. Navigate to the report sale page.
2. Wait for the page to load.
3. Select a date using the **วันที่เริ่ม** calendar.
4. Select the same date using the **วันที่สิ้นสุด** calendar.
3. Click the **'ออกรายงาน'** button to generate the report.
4. Wait for the new popup page and download event.
5. Click the 'excel' button to export the report.

#### 4. Execute Sale Point
1. Navigate to the sale point report page.
2. Wait for the page to load.
3. Wait for the new popup page and download event.
4. Click the 'excel' button to export the report.

#### 5. Execute Sale Bills
1. Navigate to the sale bills page.
2. Wait for the page to load.
3. Select the desired date range and apply the filter.
4. Search for **'ร้านค้าประชารัฐบ้านดอน'** to check for purchase bills.
5. If a matching bill exists, open it and extract the total purchase and each product's purchase price.
6. Use the extracted data together with product information from the product code page for further calculations.

#### 6. Execute Product Code
1. Navigate to the product code page.
2. Search for the product code obtained from Sale Bills.
3. Open the matching product details.
4. Extract the **average cost price** (ราคาต้นทุนเฉลี่ย).
5. Sum the difference between the average cost price and the purchase price from Sale Bills.

#### 7. Process and Format Data
1. Read data from every `.xlsx` file, using only the last row of each file.
2. Format the extracted data into the following columns:

   `วันที่, ยอดขายสด, บัตรสวัสดิการแห่งรัฐ, สแกนจ่าย, บัตรสถาบันการเงิน, ยอดขายทั้งหมด, แทงขาย, ยอดขายจริง, เงินสดนำฝาก, ต้นทุนขาย, ต้นทุนขายหลังหักแทงขาย, กำไรเบื้องต้น, กำไรหลังหักแทงขาย, ยอดขายลูกค้าทั่วไป, จำนวนลูกค้าทั่วไป, ส่วนลด, ส่วนต่าง, จำนวนลูกค้าใช้บัตรรัฐ`

3. Apply the following calculations:
   - **วันที่:** Format as `dd/mm`.
   - **ยอดขายทั้งหมด:** ยอดขายสด + บัตรสวัสดิการแห่งรัฐ + สแกนจ่าย + บัตรสถาบันการเงิน.
   - **แทงขาย:** Total purchase amount from Sale Bills.
   - **ยอดขายจริง:** ยอดขายสด - แทงขาย.
   - **ต้นทุนขายหลังหักแทงขาย:** ต้นทุนขาย - แทงขาย.
   - **กำไรหลังหักแทงขาย:** กำไรเบื้องต้น - ส่วนต่าง.
   - **ส่วนต่าง:** Sum of the differences between average cost prices and purchase prices from Sale Bills.
   - **จำนวนลูกค้าใช้บัตรรัฐ:** Floor(บัตรสวัสดิการแห่งรัฐ).

4. Combine all processed data into a single dataset.
5. Add a final row containing the **sum of all numeric columns**. Exclude the date column from summation.
6. Export the final dataset as an `.xlsx` file.

Google Sheets integration will be implemented later.

#### Notes
1. Clear the `temp` folder before each execution to prevent leftover files from previous runs.
2. Download all `.xlsx` files to a temporary folder `temp\`.
3. Store all downloaded files in `temp\` for processing.
---