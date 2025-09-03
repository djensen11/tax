import csv
import re
from typing import List, Dict, Tuple
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os

app = Flask(__name__)
CORS(app)

class TaxCalculator:
    def __init__(self, csv_file_path: str):
        self.tax_brackets = self._load_tax_brackets(csv_file_path)
    
    def _parse_income_range(self, income_str: str) -> Tuple[float, float]:
        """Parse income range string like '$10,000 to $20,000' into tuple of floats."""
        # Remove dollar signs and commas, then extract numbers
        clean_str = income_str.replace('$', '').replace(',', '')
        
        # Handle different formats
        if 'to' in clean_str:
            parts = clean_str.split('to')
            lower = float(parts[0].strip())
            upper = float(parts[1].strip())
        elif 'or more' in clean_str or 'and over' in clean_str or 'and above' in clean_str:
            # For the highest bracket - extract the number before "or more"/"and over"
            numbers = re.findall(r'\d+', clean_str)
            if numbers:
                lower = float(''.join(numbers))  # Join all digits to get full number
            else:
                lower = 0.0
            upper = float('inf')
        else:
            # Single value case
            lower = float(clean_str)
            upper = float('inf')
        
        return lower, upper
    
    def _load_tax_brackets(self, csv_file_path: str) -> Dict[str, List[Dict]]:
        """Load tax brackets from CSV file."""
        brackets = {
            'single': [],
            'married_joint': [],
            'head_of_household': []
        }
        
        with open(csv_file_path, 'r', newline='', encoding='utf-8') as file:
            reader = csv.DictReader(file)
            
            for row in reader:
                tax_rate = float(row['Tax Rate'].replace('%', '')) / 100
                
                # Parse income ranges for each filing status
                single_range = self._parse_income_range(row['For Single\xa0Filers'])
                married_range = self._parse_income_range(row['For Married Individuals Filing Joint Returns'])
                head_range = self._parse_income_range(row['For Heads of Households'])
                
                brackets['single'].append({
                    'rate': tax_rate,
                    'min_income': single_range[0],
                    'max_income': single_range[1]
                })
                
                brackets['married_joint'].append({
                    'rate': tax_rate,
                    'min_income': married_range[0],
                    'max_income': married_range[1]
                })
                
                brackets['head_of_household'].append({
                    'rate': tax_rate,
                    'min_income': head_range[0],
                    'max_income': head_range[1]
                })
        
        return brackets
    
    def calculate_tax(self, income: float, filing_status: str) -> Dict[str, float]:
        """Calculate federal income tax based on income and filing status."""
        if filing_status not in self.tax_brackets:
            raise ValueError(f"Invalid filing status: {filing_status}")
        
        brackets = self.tax_brackets[filing_status]
        total_tax = 0.0
        
        for bracket in brackets:
            bracket_min = bracket['min_income']
            bracket_max = bracket['max_income']
            bracket_rate = bracket['rate']
            
            # Skip if income is below this bracket
            if income <= bracket_min:
                continue
            
            # Calculate how much income falls in this bracket
            if bracket_max == float('inf'):
                # Highest bracket - tax all income above the minimum
                taxable_in_bracket = income - bracket_min
            else:
                # Tax only the income that falls within this bracket
                taxable_in_bracket = min(income, bracket_max) - bracket_min
            
            # Only tax if there's income in this bracket
            if taxable_in_bracket > 0:
                tax_in_bracket = taxable_in_bracket * bracket_rate
                total_tax += tax_in_bracket
        
        # Calculate effective tax rate
        effective_rate = (total_tax / income) * 100 if income > 0 else 0
        
        return {
            'total_tax': round(total_tax, 2),
            'effective_rate': round(effective_rate, 2),
            'income': income
        }

# Initialize calculator
calculator = TaxCalculator('tax_brackets.csv')

@app.route('/')
def index():
    """Serve the main HTML page."""
    return send_from_directory('.', 'index.html')

@app.route('/<path:filename>')
def serve_static(filename):
    """Serve static files (CSS, JS, etc.)."""
    return send_from_directory('.', filename)

@app.route('/calculate', methods=['POST'])
def calculate_tax():
    """Calculate tax based on income and filing status."""
    try:
        data = request.get_json()
        income = float(data['income'])
        filing_status = data['filing_status']
        
        if income < 0:
            return jsonify({'error': 'Income cannot be negative'}), 400
        
        result = calculator.calculate_tax(income, filing_status)
        return jsonify(result)
    
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': 'An error occurred during calculation'}), 500

@app.route('/brackets')
def get_brackets():
    """Get tax bracket information."""
    return jsonify(calculator.tax_brackets)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
