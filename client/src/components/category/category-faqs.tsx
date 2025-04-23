import React from 'react';
import { 
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Category } from '@shared/schema';

// FAQ content for each category
export const categoryFaqs: Record<string, { question: string; answer: string }[]> = {
  // Default FAQs for any category
  default: [
    {
      question: "How do I choose the right contractor for my project?",
      answer: "When selecting a contractor, consider their experience, licensing, insurance, past work examples, reviews, and get detailed written estimates. Ask for references and check their credentials with local authorities. Make sure they understand your project requirements and timeline."
    },
    {
      question: "What questions should I ask before hiring a contractor?",
      answer: "Important questions include: Are you licensed and insured? Can you provide references? How long have you been in business? Have you done similar projects? What's your timeline? How do you handle changes or unexpected issues? Will we need permits? What's your payment schedule? Will you provide a written contract? Who will be on site daily?"
    },
    {
      question: "How do payment terms typically work with contractors?",
      answer: "Most contractors require a down payment (10-30% of total cost), followed by progress payments at key milestones. Never pay the full amount upfront. The final payment should only be made after you've inspected and approved all work. Always get payment terms in writing and consider using escrow services for large projects."
    }
  ],
  // Plumbers category
  plumbers: [
    {
      question: "How do I know if I need a plumber or if it's a DIY fix?",
      answer: "Simple issues like unclogging a drain or fixing a running toilet can often be DIY projects. However, call a professional plumber for pipe leaks, water heater problems, sewer line issues, persistent clogs, low water pressure throughout the house, or any gas line work. DIY plumbing mistakes can lead to expensive water damage."
    },
    {
      question: "What's the difference between licensed and unlicensed plumbers?",
      answer: "Licensed plumbers have completed required training, passed exams, and maintain insurance and bonding. They understand building codes and safety regulations. Unlicensed plumbers may charge less but often lack formal training and insurance, which could lead to substandard work, code violations, and no protection if something goes wrong."
    },
    {
      question: "How can I prevent common plumbing emergencies?",
      answer: "Regular maintenance helps prevent emergencies: inspect visible pipes quarterly for leaks, don't flush anything besides toilet paper, use drain screens to catch hair and debris, avoid chemical drain cleaners, know where your main water shutoff valve is, insulate pipes in cold weather, and schedule annual professional inspections to catch small issues before they become big problems."
    }
  ],
  // Electricians category
  electricians: [
    {
      question: "When should I call an electrician versus doing electrical work myself?",
      answer: "You should always call a licensed electrician for: installing new outlets or fixtures, upgrading electrical panels, persistent circuit breaker trips, flickering lights that don't resolve with bulb replacement, burnt outlets, any burning smell from electrical components, or any work requiring permits. DIY electrical work can be dangerous and may violate building codes or insurance policies."
    },
    {
      question: "How often should I have my home's electrical system inspected?",
      answer: "Homes under 40 years old should have electrical inspections every 10 years. Homes over 40 years old should be inspected every 5-7 years. Additionally, schedule an inspection when purchasing a new home, after a major renovation, or if you experience frequent electrical issues. Regular inspections help prevent fire hazards and ensure your system keeps up with modern appliance demands."
    },
    {
      question: "What electrical upgrades increase home value and safety?",
      answer: "Valuable electrical upgrades include: replacing an outdated electrical panel, adding GFCI outlets in kitchens and bathrooms, installing AFCI protection for bedrooms, updating old aluminum wiring, adding more outlets in older homes, installing smart switches and programmable thermostats, upgrading to LED lighting, and adding whole-house surge protection. These upgrades both improve safety and appeal to potential buyers."
    }
  ],
  // Landscapers category
  landscapers: [
    {
      question: "What's the difference between landscaping and lawn maintenance?",
      answer: "Landscaping involves designing and installing features like gardens, hardscapes, irrigation systems, lighting, and structural elements - it transforms your outdoor space. Lawn maintenance is routine upkeep like mowing, weeding, fertilizing, pruning, and seasonal cleanup. Many landscaping companies offer both services, but some specialize in just one area."
    },
    {
      question: "How often should professional landscaping maintenance be performed?",
      answer: "Basic lawn maintenance (mowing, edging) is typically needed weekly during growing season and biweekly in slower seasons. Fertilization should occur 4-6 times yearly. Pruning schedules vary by plant type, but most need attention 1-3 times yearly. Irrigation systems need spring activation and fall winterization. Professional landscapers can create a custom maintenance schedule for your specific property needs."
    },
    {
      question: "What should I consider when planning a landscaping project budget?",
      answer: "When budgeting for landscaping, consider: design fees (typically 5-15% of total project), hardscaping costs (patios, walkways, retaining walls), plants and materials, irrigation installation, lighting, labor costs, permits if required, and a 10-20% contingency for unexpected issues. Phasing your project over time can make costs more manageable while still achieving your vision."
    }
  ],
  // HVAC category
  hvac: [
    {
      question: "How often should I have my HVAC system serviced?",
      answer: "You should schedule professional HVAC maintenance twice yearly: in spring for your air conditioning system and in fall for your heating system. This preventive maintenance helps ensure efficiency, extends equipment life, prevents breakdowns during extreme weather, and maintains warranty coverage. Most HVAC companies offer maintenance plans with priority service and discounts."
    },
    {
      question: "How do I know when it's time to replace my HVAC system versus repairing it?",
      answer: "Consider replacement if: your system is over 15 years old (10 for heat pumps), repairs would cost more than 50% of replacement, your energy bills are steadily increasing despite maintenance, you're experiencing frequent breakdowns, your home has comfort issues, or your system uses R-22 refrigerant (being phased out). A new system costs more upfront but offers better efficiency, comfort, and reliability."
    },
    {
      question: "What size HVAC system does my home need?",
      answer: "HVAC sizing depends on multiple factors: your home's square footage, insulation levels, window efficiency, ceiling height, local climate, and home orientation. Professional HVAC contractors should perform a Manual J load calculation rather than simply using square footage. An oversized system cycles too frequently, while an undersized one runs constantly; both situations cause inefficiency and comfort issues."
    }
  ],
  // Roofers category
  roofers: [
    {
      question: "How do I know if I need a roof repair or complete replacement?",
      answer: "Consider repair if: damage is confined to a small area, your roof is relatively new (under 15 years), shingles are missing but underlayment is intact, and there are no signs of water damage inside. Consider replacement if: your roof is approaching its lifespan end (20+ years for asphalt), there are widespread issues, multiple leaks exist, the roof deck is damaged, or you have extensive interior water damage."
    },
    {
      question: "What are the signs that my roof needs attention?",
      answer: "Warning signs include: missing, cracked, or curling shingles; granules in gutters; exposed nail heads; damaged flashing around chimneys or vents; sagging areas; daylight visible through roof boards; water stains on ceilings or walls; higher energy bills; and excessive mold or algae growth. Don't wait for a leak to appear, as damage may already be extensive by then."
    },
    {
      question: "How long should a new roof last?",
      answer: "Roof lifespan varies by material: 3-tab asphalt shingles last 15-20 years, architectural asphalt shingles 20-30 years, metal roofs 40-70 years, tile roofs 50+ years, and slate roofs 75-100+ years. Factors affecting longevity include material quality, proper installation, ventilation adequacy, maintenance frequency, climate conditions, and tree coverage. Most roofing warranties are prorated after the initial years."
    }
  ],
  // Painters category
  painters: [
    {
      question: "How do I prepare my home for professional painters?",
      answer: "Before painters arrive: remove or cover furniture and valuables, take down wall decorations and fill holes, clean walls to remove dust and grime, trim back bushes near the house for exterior jobs, move vehicles away from work areas, secure pets in separate spaces, and ensure clear access to all areas being painted. Good painters will handle detailed prep work like sanding and priming, but these steps help the project go smoothly."
    },
    {
      question: "How long should interior and exterior paint jobs last?",
      answer: "Properly applied interior paint typically lasts 5-10 years depending on the room (kitchens and bathrooms wear faster than bedrooms), paint quality, wall preparation, and household activity level. Exterior paint generally lasts 5-7 years for wood surfaces, 7-10 years for stucco, and 15-20 years for brick. Higher-quality paints, proper preparation, and professional application significantly extend longevity."
    },
    {
      question: "What's the difference between cheap and premium paints?",
      answer: "Premium paints contain more solids (resins and pigments) and fewer solvents, providing better coverage, durability, stain resistance, and washability. They apply more smoothly, require fewer coats, resist fading, and maintain color consistency. While premium paints cost 50-100% more upfront, they often prove more economical long-term by lasting longer and requiring less material. Quality paint is especially important in high-traffic areas and exterior applications."
    }
  ],
  // General contractors category
  "general-contractors": [
    {
      question: "What exactly does a general contractor do?",
      answer: "A general contractor oversees and manages entire construction projects from planning through completion. They handle permits, coordinate and hire subcontractors (electricians, plumbers, etc.), schedule inspections, source materials, manage budgets and timelines, and ensure work meets building codes. They serve as your main point of contact and take responsibility for the project's success, allowing you to avoid managing multiple contractors yourself."
    },
    {
      question: "Do I need a general contractor for my renovation project?",
      answer: "You likely need a general contractor if: your project involves multiple types of work (electrical, plumbing, structural), requires permits, will take more than a week, involves major structural changes, or costs over $10,000. For simple projects involving just one trade (like replacing flooring), hiring specialists directly might be sufficient. Complex projects benefit from a GC's expertise in sequencing work and managing subcontractors."
    },
    {
      question: "How does a general contractor charge for their services?",
      answer: "General contractors typically use one of three models: 1) Cost-plus (charging for direct costs plus 15-25% markup for overhead/profit), 2) Fixed-fee (one predetermined price for the entire project based on plans and specifications), or 3) Time and materials (hourly rate plus cost of materials). Large projects usually use fixed-fee contracts with scheduled payments tied to completion milestones and clearly defined change order procedures."
    }
  ],
};

interface CategoryFAQsProps {
  category: Category | null;
}

const CategoryFAQs: React.FC<CategoryFAQsProps> = ({ category }) => {
  // Determine which FAQs to display based on the category
  const getCategoryFaqs = () => {
    if (!category) return categoryFaqs.default;
    
    // Try to match by category slug, fallback to default FAQs if not found
    const categoryKey = category.slug.toLowerCase();
    return categoryFaqs[categoryKey] || categoryFaqs.default;
  };
  
  const faqs = getCategoryFaqs();
  
  return (
    <div className="py-12 border-t border-gray-200 mt-12">
      <h2 className="text-2xl md:text-3xl font-heading font-bold mb-6 text-center">
        Frequently Asked Questions{category ? ` About ${category.name}` : ''}
      </h2>
      <p className="text-gray-600 text-center mb-8 max-w-3xl mx-auto">
        Find answers to common questions about {category ? `${category.name.toLowerCase()}` : 'contractors'} 
        and how to choose the right professional for your project.
      </p>
      <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-sm">
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, index) => (
            <AccordionItem key={index} value={`item-${index}`}>
              <AccordionTrigger className="text-left font-medium">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent>
                <p className="text-muted-foreground">{faq.answer}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
      
      <div className="text-center mt-10">
        <p className="text-gray-600 mb-4">Looking for more information and advice?</p>
        <a 
          href="/blog" 
          className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
        >
          Read our blog articles
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </a>
      </div>
    </div>
  );
};

export default CategoryFAQs;