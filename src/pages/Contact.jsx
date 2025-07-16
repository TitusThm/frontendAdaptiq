export default function Contact() {
  return (
    <div className="min-h-screen bg-white py-12">
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="text-3xl font-bold mb-8 text-center">Contact Us</h1>
        
        <div className="space-y-6 text-gray-700">
          <p className="text-lg text-center mb-8">
            We're here to help! Reach out to us with any questions, feedback, or support needs.
          </p>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Get in Touch</h2>
            
            <p>
              <strong>Email:</strong> support@adaptiq.com
            </p>
            
            <p>
              <strong>General Inquiries:</strong> info@adaptiq.com
            </p>
            
            <p>
              <strong>Phone:</strong> +49 89 1234 5678<br />
              <span className="text-gray-500">Monday - Friday, 9:00 AM - 6:00 PM CET</span>
            </p>
            
            <p>
              <strong>Address:</strong><br />
              Technical University of Munich<br />
              Arcisstraße 21<br />
              80333 Munich, Germany
            </p>
          </div>

          <div className="space-y-4 pt-6">
            <h2 className="text-xl font-semibold">Common Questions</h2>
            
            <p>
              <strong>How do I cancel my subscription?</strong><br />
              You can cancel your subscription anytime through your account settings.
            </p>
            
            <p>
              <strong>Can I change my training plan?</strong><br />
              Yes, if you’re a Premium user. You can generate a new training plan anytime by updating
              your fitness goals and preferences on your profile page. If you’re on the free plan, 
              you’ll need to wait until your current training plan ends before generating a new one.
            </p>
            
            
          </div>

          <div className="pt-6">
            <p className="text-center">
              We typically respond to all inquiries within 24 hours during business days.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
} 