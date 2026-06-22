from flask import Flask
from flask_mail import Mail, Message

app = Flask(__name__)

app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 587
app.config['MAIL_USE_SSL'] = False
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = 'jayash.subs@gmail.com'    
app.config['MAIL_PASSWORD'] = 'emiwpwrqefjdzouf'  
app.config['MAIL_DEFAULT_SENDER'] = 'jayash.subs@gmail.com'
app.config['MAIL_SUPPRESS_SEND'] = False     

mail = Mail(app)

with app.app_context():
    try:
        msg = Message(
            subject="Test Email from Flask",
            recipients=["your_email@gmail.com"],  # Send to yourself
            body="If you received this, email is working!"
        )
        mail.send(msg)
        print("✅ Email sent successfully!")
    except Exception as e:
        print(f"❌ Error: {e}")