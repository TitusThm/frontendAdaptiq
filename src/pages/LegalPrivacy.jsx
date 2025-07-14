export default function LegalPrivacy() {
  return (
    <div className="min-h-screen bg-white py-12">
      <div className="max-w-4xl mx-auto px-6">
        <h1 className="text-3xl font-bold mb-8 text-center">Legal & Privacy</h1>
        
        <div className="space-y-8 text-gray-700">
          <section>
            <h2 className="text-xl font-semibold mb-4">Privacy Policy</h2>
            <p className="mb-4">
              At ADAPTIQ, we take your privacy seriously. We collect and use your personal information 
              to provide personalized fitness training plans and improve our services.
            </p>
            <p className="mb-4">
              We collect information such as your name, email, fitness goals, workout data, and health 
              information you choose to share. This data is used solely to create your training plans 
              and track your progress.
            </p>
            <p className="mb-4">
              We do not sell your personal information to third parties. Your data is securely stored 
              and protected using industry-standard encryption methods.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Terms of Service</h2>
            <p className="mb-4">
              By using ADAPTIQ, you agree to our terms of service. Our platform provides AI-powered 
              fitness guidance, but this is not medical advice. Always consult healthcare professionals 
              before starting any exercise program.
            </p>
            <p className="mb-4">
              You are responsible for providing accurate information and using the service appropriately. 
              We reserve the right to modify these terms at any time.
            </p>
            <p className="mb-4">
              Premium subscriptions auto-renew unless cancelled. You can cancel anytime through your 
              account settings. Refunds are available within 30 days of purchase.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Cookies</h2>
            <p className="mb-4">
              We use cookies to improve your experience on our website. These help us remember your 
              preferences and analyze how you use our platform.
            </p>
            <p className="mb-4">
              You can control cookies through your browser settings. Disabling cookies may affect 
              some website functionality.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4">Contact</h2>
            <p>
              For questions about our privacy policy or terms of service, please contact us at 
              legal@adaptiq.com or through our contact page.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
} 