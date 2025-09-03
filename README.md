# Federal Income Tax Calculator

A web application that calculates federal income tax based on 2024 tax brackets. The application features a clean, modern interface with a donut chart visualization showing the tax breakdown.

## Features

- **Tax Calculation**: Calculates federal income tax based on current tax brackets
- **Multiple Filing Statuses**: Supports Single, Married Filing Jointly, and Head of Household
- **Visual Representation**: Interactive donut chart showing tax vs. after-tax income
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Real-time Calculation**: Instant results with smooth animations

## Installation

1. Clone or download the project files
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

## Usage

1. Start the Flask server:
   ```bash
   python tax_calculator.py
   ```

2. Open your web browser and navigate to:
   ```
   http://localhost:5000
   ```

3. Enter your annual income and select your filing status
4. Click "Calculate Tax" to see your results

## Tax Bracket Data

The application uses 2024 federal income tax brackets stored in `tax_brackets.csv`. The brackets include:

- 10% - 37% tax rates
- Different income ranges for each filing status
- Progressive tax calculation (marginal tax rates)

## File Structure

- `tax_calculator.py` - Flask backend with tax calculation logic
- `tax_brackets.csv` - Tax bracket data for 2024
- `index.html` - Main web interface
- `styles.css` - Styling and responsive design
- `script.js` - Frontend JavaScript functionality
- `requirements.txt` - Python dependencies

## API Endpoints

- `GET /` - Serves the main HTML page
- `POST /calculate` - Calculates tax based on income and filing status
- `GET /brackets` - Returns tax bracket information

## Example API Usage

```javascript
// Calculate tax for $75,000 income, single filing
fetch('/calculate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
        income: 75000,
        filing_status: 'single'
    })
})
.then(response => response.json())
.then(data => console.log(data));
```

## Technical Details

- **Backend**: Python Flask with CSV data parsing
- **Frontend**: Vanilla HTML, CSS, and JavaScript
- **Charts**: Chart.js for donut chart visualization
- **Styling**: Modern CSS with gradients and animations
- **Responsive**: Mobile-first design approach
