import PolicyLayout from "@/components/layout/policy-layout";
import { Link } from "wouter";

const TermsOfService = () => {
  return (
    <PolicyLayout
      title="Terms of Service"
      description="Read about the terms and conditions that govern your use of BrightPath Contractors' website and services."
    >
      <div>
        <h1 className="font-heading font-bold text-3xl md:text-4xl mb-6">Terms of Service</h1>
        <p className="text-gray-500 mb-8">Last updated: April 22, 2025</p>
        
        <div className="prose prose-lg max-w-none">
          <h2>Introduction</h2>
          <p>
            Welcome to BrightPath Contractors. These terms and conditions outline the rules and regulations 
            for the use of our website and services.
          </p>
          <p>
            By accessing this website, we assume you accept these terms and conditions in full. 
            Do not continue to use BrightPath Contractors if you do not agree to all of the terms and conditions stated on this page.
          </p>
          
          <h2>License to Use Website</h2>
          <p>
            Unless otherwise stated, BrightPath Contractors and/or its licensors own the intellectual property rights 
            for all material on this website. All intellectual property rights are reserved.
          </p>
          <p>
            You may view, download, and print pages from the website for your own personal use, 
            subject to the restrictions set out below and elsewhere in these terms and conditions.
          </p>
          
          <h2>Restrictions</h2>
          <p>You are specifically restricted from all of the following:</p>
          <ul>
            <li>Publishing any website material in any other media</li>
            <li>Selling, sublicensing and/or otherwise commercializing any website material</li>
            <li>Publicly performing and/or showing any website material</li>
            <li>Using this website in any way that is or may be damaging to this website</li>
            <li>Using this website in any way that impacts user access to this website</li>
            <li>Using this website contrary to applicable laws and regulations, or in a way that causes, or may cause, harm to the website, or to any person or business entity</li>
          </ul>
          
          <h2>User Content</h2>
          <p>
            In these terms and conditions, "User Content" shall mean any audio, video, text, images or other material 
            you choose to display on this website. By displaying your User Content, you grant BrightPath Contractors 
            a non-exclusive, worldwide, irrevocable, royalty-free, sublicensable license to use, reproduce, adapt, publish, 
            translate and distribute it in any and all media.
          </p>
          <p>
            Your User Content must be your own and must not be infringing on any third party's rights. 
            BrightPath Contractors reserves the right to remove any of your content from this website at any time without notice.
          </p>
          
          <h2>No Warranties</h2>
          <p>
            This website is provided "as is," with all faults, and BrightPath Contractors expresses no representations 
            or warranties, of any kind related to this website or the materials contained on this website.
          </p>
          
          <h2>Limitation of Liability</h2>
          <p>
            In no event shall BrightPath Contractors, nor any of its officers, directors and employees, 
            be held liable for anything arising out of or in any way connected with your use of this website.
          </p>
          
          <h2>Indemnification</h2>
          <p>
            You hereby indemnify to the fullest extent BrightPath Contractors from and against any and all liabilities, 
            costs, demands, causes of action, damages and expenses arising in any way related to your breach of any of 
            the provisions of these terms.
          </p>
          
          <h2>Severability</h2>
          <p>
            If any provision of these terms is found to be invalid under any applicable law, such provisions shall be 
            deleted without affecting the remaining provisions herein.
          </p>
          
          <h2>Variation of Terms</h2>
          <p>
            BrightPath Contractors is permitted to revise these terms at any time as it sees fit, and by using this website
            you are expected to review these terms on a regular basis.
          </p>
          
          <h2>Governing Law & Jurisdiction</h2>
          <p>
            These terms will be governed by and interpreted in accordance with the laws of the State of Florida,
            and you submit to the non-exclusive jurisdiction of the state and federal courts located in Florida
            for the resolution of any disputes.
          </p>
          
          <div className="my-8 flex justify-between">
            <Link href="/privacy-policy" className="text-primary hover:underline">
              Privacy Policy
            </Link>
            <Link href="/cookie-policy" className="text-primary hover:underline">
              Cookie Policy
            </Link>
          </div>
          
          <div className="mt-8">
            <Link href="/" className="text-primary hover:underline">
              &larr; Back to Home
            </Link>
          </div>
        </div>
      </div>
    </PolicyLayout>
  );
};

export default TermsOfService;