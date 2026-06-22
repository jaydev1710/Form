import os
import json
from dotenv import load_dotenv

load_dotenv()
import os

from flask_mail import Mail, Message
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from werkzeug.utils import secure_filename

app = Flask(__name__)
CORS(app)
app.config["MAIL_USERNAME"] = os.getenv("MAIL_USERNAME")
app.config["MAIL_PASSWORD"] = os.getenv("MAIL_PASSWORD")


# PostgreSQL configuration - UPDATE WITH YOUR PASSWORD
# app.config["SQLALCHEMY_DATABASE_URI"] = (
#     "postgresql://postgres:1234@db:5432/form_app"
app.config["SQLALCHEMY_DATABASE_URI"] = "postgresql://postgres:1234@localhost:5432/form_app"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["MAX_CONTENT_LENGTH"] = 2 * 1024 * 1024  # 2MB max

# Email Configuration
app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 587
app.config['MAIL_USE_SSL'] = False
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = 'jayash.subs@gmail.com'    
app.config['MAIL_PASSWORD'] = 'emiwpwrqefjdzouf'  
app.config['MAIL_DEFAULT_SENDER'] = 'jayash.subs@gmail.com'
app.config['MAIL_SUPPRESS_SEND'] = False


mail = Mail(app)

# File upload folder
UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

db = SQLAlchemy(app)


# Database Model
class Application(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    applicant_data = db.Column(db.Text, nullable=False)
    education_data = db.Column(db.Text, nullable=False)
    resume_filename = db.Column(db.String(255))
    photo_filename = db.Column(db.String(255))
    signature_filename = db.Column(db.String(255))
    consent = db.Column(db.Boolean, default=False)
    submitted_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "applicant_data": json.loads(self.applicant_data),
            "education_data": json.loads(self.education_data),
            "resume_filename": self.resume_filename,
            "photo_filename": self.photo_filename,
            "signature_filename": self.signature_filename,
            "consent": self.consent,
            "submitted_at": self.submitted_at.isoformat(),
        }


# Create tables
with app.app_context():
    db.create_all()


@app.route("/api/applications", methods=["POST"])
def submit_application():
    try:
        applicant_data = request.form.get("applicant")
        education_data = request.form.get("education")
        consent = request.form.get("consent") == "true"

        resume = request.files.get("resume")
        photo = request.files.get("photo")
        signature = request.files.get("signature")

        resume_filename = None
        photo_filename = None
        signature_filename = None

        if resume:
            resume_filename = f"resume_{datetime.now().timestamp()}_{secure_filename(resume.filename)}"
            resume.save(os.path.join(app.config["UPLOAD_FOLDER"], resume_filename))

        if photo:
            photo_filename = (
                f"photo_{datetime.now().timestamp()}_{secure_filename(photo.filename)}"
            )
            photo.save(os.path.join(app.config["UPLOAD_FOLDER"], photo_filename))

        if signature:
            signature_filename = f"sig_{datetime.now().timestamp()}_{secure_filename(signature.filename)}"
            signature.save(
                os.path.join(app.config["UPLOAD_FOLDER"], signature_filename)
            )

        application = Application(
            applicant_data=applicant_data,
            education_data=education_data,
            resume_filename=resume_filename,
            photo_filename=photo_filename,
            signature_filename=signature_filename,
            consent=consent,
        )

        db.session.add(application)
        db.session.commit()

        # Send email notification
        # After db.session.commit() in submit_application function
        send_application_email(
            json.loads(applicant_data), 
            json.loads(education_data),
        {
            'resume': resume_filename,
            'photo': photo_filename,
            'signature': signature_filename
        }
    )

        return (
            jsonify(
                {
                    "success": True,
                    "message": "Application submitted",
                    "id": application.id,
                }
            ),
            201,
        )

    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


@app.route("/api/applications", methods=["GET"])
def get_applications():
    try:
        applications = Application.query.order_by(Application.submitted_at.desc()).all()
        return (
            jsonify(
                {
                    "success": True,
                    "applications": [app.to_dict() for app in applications],
                }
            ),
            200,
        )
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


@app.route("/api/applications/<int:app_id>", methods=["DELETE"])
def delete_application(app_id):
    try:
        application = Application.query.get(app_id)
        if application:
            db.session.delete(application)
            db.session.commit()
            return jsonify({"success": True, "message": "Deleted"}), 200
        return jsonify({"success": False, "message": "Not found"}), 404
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500


@app.route("/api/download/<filename>", methods=["GET"])
def download_file(filename):
    from flask import send_file

    file_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
    if os.path.exists(file_path):
        return send_file(file_path, as_attachment=True)
    return jsonify({"success": False, "message": "File not found"}), 404


# jlxa cejy nlth fyf
# email config logic
def send_application_email(applicant_data, education_data, files_list):
    try:
        recipient_email = applicant_data.get('emailId')
        admin_email = 'your_admin_email@gmail.com'
        
        subject = f"New Application Received - {applicant_data.get('fullName')}"
        
        html_body = f"""
        <h2>New Application Submitted</h2>
        <p><strong>Name:</strong> {applicant_data.get('fullName')}</p>
        <p><strong>Email:</strong> {applicant_data.get('emailId')}</p>
        <p><strong>Phone:</strong> {applicant_data.get('mobileNumber')}</p>
        <p><strong>Submitted at:</strong> {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}</p>
        <hr>
        <p>Login to admin dashboard to view full details and download all documents.</p>
        """
        
        # Send to Admin with attachments
        msg_admin = Message(subject, recipients=[admin_email], html=html_body)
        
        # Attach Resume if exists
        if files_list.get('resume'):
            resume_path = os.path.join(app.config['UPLOAD_FOLDER'], files_list['resume'])
            if os.path.exists(resume_path):
                with app.open_resource(resume_path) as fp:
                    msg_admin.attach(
                        files_list['resume'], 
                        "application/pdf", 
                        fp.read()
                    )
        
        # Attach Photo if exists
        if files_list.get('photo'):
            photo_path = os.path.join(app.config['UPLOAD_FOLDER'], files_list['photo'])
            if os.path.exists(photo_path):
                with app.open_resource(photo_path) as fp:
                    msg_admin.attach(
                        files_list['photo'],
                        "image/jpeg",
                        fp.read()
                    )
        
        # Attach Signature if exists
        if files_list.get('signature'):
            sig_path = os.path.join(app.config['UPLOAD_FOLDER'], files_list['signature'])
            if os.path.exists(sig_path):
                with app.open_resource(sig_path) as fp:
                    msg_admin.attach(
                        files_list['signature'],
                        "image/jpeg",
                        fp.read()
                    )
        
        mail.send(msg_admin)
        
        # Send confirmation to Applicant (without attachments)
        msg_applicant = Message(
            "Application Received - Confirmation", 
            recipients=[recipient_email],
            html="<h3>Thank you for your application!</h3><p>We have received your application and will review it shortly.</p>"
        )
        mail.send(msg_applicant)
        
        print(f"✅ Emails sent with attachments to {admin_email}")
        return True
        
    except Exception as e:
        print(f"❌ Email error: {e}")
        return False

if __name__ == "__main__":
    app.run(debug=True, port=5000)
