import { Helmet } from "react-helmet";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import ContactForm from "@/components/contact/contact-form";
import { 
  MapPin, Phone, Mail, CheckCircle
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const ContactPage = () => {
  return (
    <>
      <Helmet>
        <title>List Your Business - BrightPath Contractors</title>
        <meta name="description" content="Join our directory of trusted contractors and connect with homeowners looking for your services. Submit your business details to get listed." />
      </Helmet>
      
      <div className="min-h-screen flex flex-col bg-offwhite">
        <Header />
        
        <main className="flex-grow py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <div className="text-center mb-12">
                <h1 className="font-heading font-bold text-3xl md:text-4xl mb-4">
                  List Your Business on BrightPath
                </h1>
                <p className="text-gray-600 max-w-2xl mx-auto">
                  Join our directory of trusted contractors and connect with homeowners looking for your services
                </p>
              </div>
              
              <div className="bg-primary rounded-lg overflow-hidden shadow-lg">
                <div className="flex flex-col md:flex-row">
                  <div className="md:w-1/2 p-8 md:p-12">
                    <h2 className="font-heading font-bold text-2xl md:text-3xl text-white mb-4">
                      Ready to List Your Business?
                    </h2>
                    <p className="text-white/90 mb-8">
                      Complete the form below to submit your business details and we'll review your application
                    </p>
                    
                    <ContactForm />
                  </div>
                  
                  <div className="md:w-1/2 bg-primary-600 relative hidden md:block">
                    <div className="absolute inset-0 bg-gradient-to-r from-primary to-transparent"></div>
                    <div className="relative z-10 p-12 h-full flex flex-col justify-center">
                      <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
                        <h3 className="font-heading font-semibold text-xl text-white mb-4">
                          Benefits of Joining BrightPath
                        </h3>
                        <ul className="space-y-3 text-white/90">
                          <li className="flex items-center">
                            <CheckCircle className="text-yellow-400 mr-2 h-5 w-5" />
                            <span>Increased visibility to local customers</span>
                          </li>
                          <li className="flex items-center">
                            <CheckCircle className="text-yellow-400 mr-2 h-5 w-5" />
                            <span>Professional profile with portfolio</span>
                          </li>
                          <li className="flex items-center">
                            <CheckCircle className="text-yellow-400 mr-2 h-5 w-5" />
                            <span>Review management system</span>
                          </li>
                          <li className="flex items-center">
                            <CheckCircle className="text-yellow-400 mr-2 h-5 w-5" />
                            <span>Direct messaging with potential clients</span>
                          </li>
                          <li className="flex items-center">
                            <CheckCircle className="text-yellow-400 mr-2 h-5 w-5" />
                            <span>Featured placement opportunities</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
                <Card>
                  <CardContent className="pt-6 text-center">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <MapPin className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-heading font-medium text-lg mb-2">Our Location</h3>
                    <p className="text-gray-600">
                      123 Construction Ave,<br/>
                      Portland, OR 97205
                    </p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="pt-6 text-center">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Phone className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-heading font-medium text-lg mb-2">Phone Number</h3>
                    <p className="text-gray-600">
                      (555) 123-4567<br/>
                      Mon-Fri 9AM-5PM
                    </p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="pt-6 text-center">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Mail className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-heading font-medium text-lg mb-2">Email Address</h3>
                    <p className="text-gray-600">
                      info@brightpathcontractors.com<br/>
                      support@brightpathcontractors.com
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
        
        <Footer />
      </div>
    </>
  );
};

export default ContactPage;
