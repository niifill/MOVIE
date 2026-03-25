from flask import Flask, request, jsonify, render_template, session, redirect, url_for
import pandas as pd
import numpy as np
import warnings
from sklearn.linear_model import LogisticRegression

warnings.filterwarnings('ignore')

app = Flask(__name__)
app.secret_key = 'netflix_churn_secret_key'

regressor = None
columns = []

def train_model():
    global regressor, columns
    try:
        print("Loading dataset and training model...")
        netflix_dataset = pd.read_csv('netflix_user_behavior_dataset.csv')
        
        netflix_dataset.replace({'gender':{'Male':0,'Female':1,'Other':2}}, inplace=True)
        netflix_dataset.replace({'subscription_type':{'Basic':0,'Standard':1,'Premium':2}}, inplace=True)
        netflix_dataset.replace({'payment_method':{'PayPal':0,'Credit Card':1,'UPI':2,'Debit Card':3}}, inplace=True)
        netflix_dataset.replace({'primary_device':{'Mobile':0,'Tablet':1,'Smart TV':2,'Laptop':3}}, inplace=True)
        netflix_dataset.replace({'churned':{'Yes':0,'No':1}}, inplace=True)
        netflix_dataset.replace({'country':{'India':0,'USA':1,'UK':2,'Canada':3,'France':4,'Germany':5,'Australia':6,'Japan':7,'Spain':8,'Brazil':9}}, inplace=True)
        
        X = netflix_dataset.drop(columns=['user_id','churned','favorite_genre'])
        Y = netflix_dataset['churned'].astype('int')
        
        columns = list(X.columns)
        
        model = LogisticRegression(max_iter=1000, class_weight='balanced')
        model.fit(X, Y)
        
        regressor = model
        print("Model trained successfully!")
    except Exception as e:
        print(f"Error training model: {e}")

# Train the model enthusiastically on app start
train_model()

@app.route('/')
def landing():
    session.pop('logged_in', None)
    return render_template('landing.html')

@app.route('/dashboard')
def home():
    if not session.get('logged_in'):
        return redirect(url_for('login'))
    return render_template('index.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        session['logged_in'] = True
        return redirect(url_for('home'))
    return render_template('login.html')

@app.route('/result')
def result_page():
    if not session.get('logged_in'):
        return redirect(url_for('login'))
    prediction = request.args.get('pred', 'Unknown')
    return render_template('result.html', prediction=prediction)

@app.route('/logout')
def logout():
    session.pop('logged_in', None)
    return redirect(url_for('login'))

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        
        gender_map = {'Male':0,'Female':1,'Other':2}
        sub_map = {'Basic':0,'Standard':1,'Premium':2}
        pay_map = {'PayPal':0,'Credit Card':1,'UPI':2,'Debit Card':3}
        dev_map = {'Mobile':0,'Tablet':1,'Smart TV':2,'Laptop':3}
        country_map = {'India':0,'USA':1,'UK':2,'Canada':3,'France':4,'Germany':5,'Australia':6,'Japan':7,'Spain':8,'Brazil':9}
        
        input_data = []
        for col in columns:
            val = data.get(col, "")
            if col == 'gender': val = gender_map.get(val, 0)
            elif col == 'subscription_type': val = sub_map.get(val, 0)
            elif col == 'payment_method': val = pay_map.get(val, 0)
            elif col == 'primary_device': val = dev_map.get(val, 0)
            elif col == 'country': val = country_map.get(val, 0)
            else: 
                try: val = float(val) if val else 0.0
                except: val = 0.0
            input_data.append(val)
        
        input_df = pd.DataFrame([input_data], columns=columns)
        prediction = regressor.predict(input_df)[0]
        
        result = "Churns (Likely to leave... 😢)" if prediction == 0 else "Retained (Loyal User! 🎬)"
        
        return jsonify({'prediction': result, 'status': 'success'})
        
    except Exception as e:
        return jsonify({'error': str(e), 'status': 'error'})

@app.route('/report', methods=['POST'])
def report_issue():
    data = request.json
    issue = data.get('issue', 'No description')
    print(f"\n--- NEW ISSUE REPORTED ---\n{issue}\n--------------------------\n")
    return jsonify({'status': 'success', 'message': 'Issue reported successfully'})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
