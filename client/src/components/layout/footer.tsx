import { Link } from "wouter";
import { 
  HardHat, 
  MapPin, 
  Phone, 
  Mail,
  Facebook,
  Twitter,
  Instagram,
  Linkedin
} from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="font-heading font-bold text-2xl mb-4 flex items-center">
              <HardHat className="text-yellow-500 mr-2" />
              <span>BrightPath</span>
            </div>
            <p className="text-gray-400 mb-4">
              Find the perfect local contractor for your home improvement and construction needs.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Facebook size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Twitter size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Instagram size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Linkedin size={20} />
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="font-heading font-semibold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/">
                  <a className="text-gray-400 hover:text-white transition-colors">Home</a>
                </Link>
              </li>
              <li>
                <Link href="/directory">
                  <a className="text-gray-400 hover:text-white transition-colors">Directory</a>
                </Link>
              </li>
              <li>
                <Link href="/blog">
                  <a className="text-gray-400 hover:text-white transition-colors">Blog</a>
                </Link>
              </li>
              <li>
                <Link href="/contact">
                  <a className="text-gray-400 hover:text-white transition-colors">Contact</a>
                </Link>
              </li>
              <li>
                <Link href="/auth">
                  <a className="text-gray-400 hover:text-white transition-colors">Login / Register</a>
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-heading font-semibold text-lg mb-4">Popular Categories</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/directory?category=general-contractors">
                  <a className="text-gray-400 hover:text-white transition-colors">General Contractors</a>
                </Link>
              </li>
              <li>
                <Link href="/directory?category=electricians">
                  <a className="text-gray-400 hover:text-white transition-colors">Electricians</a>
                </Link>
              </li>
              <li>
                <Link href="/directory?category=plumbers">
                  <a className="text-gray-400 hover:text-white transition-colors">Plumbers</a>
                </Link>
              </li>
              <li>
                <Link href="/directory?category=painters">
                  <a className="text-gray-400 hover:text-white transition-colors">Painters</a>
                </Link>
              </li>
              <li>
                <Link href="/directory?category=hvac-technicians">
                  <a className="text-gray-400 hover:text-white transition-colors">HVAC Technicians</a>
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-heading font-semibold text-lg mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start">
                <MapPin className="mt-1 mr-3 text-gray-400 h-5 w-5 shrink-0" />
                <span className="text-gray-400">
                  123 Construction Ave,<br />Portland, OR 97205
                </span>
              </li>
              <li className="flex items-center">
                <Phone className="mr-3 text-gray-400 h-5 w-5 shrink-0" />
                <span className="text-gray-400">(555) 123-4567</span>
              </li>
              <li className="flex items-center">
                <Mail className="mr-3 text-gray-400 h-5 w-5 shrink-0" />
                <span className="text-gray-400">info@brightpathcontractors.com</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-400 text-sm mb-4 md:mb-0">
            &copy; {new Date().getFullYear()} BrightPath Contractors. All rights reserved.
          </p>
          <div className="flex space-x-6">
            <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Privacy Policy</a>
            <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Terms of Service</a>
            <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
