import { Star, StarHalf } from "lucide-react";

// Testimonial data
const testimonials = [
  {
    id: 1,
    name: "Jennifer R.",
    location: "Homeowner in Seattle",
    rating: 5,
    text: "BrightPath made it incredibly easy to find qualified contractors for our kitchen renovation. We received multiple quotes within days and found the perfect match for our project."
  },
  {
    id: 2,
    name: "Robert T.",
    location: "Electrician in Portland",
    rating: 5,
    text: "As a small electrical business, getting discovered by new clients was challenging. Since joining BrightPath, we've seen a 30% increase in customer inquiries and job requests."
  },
  {
    id: 3,
    name: "Marcus L.",
    location: "Homeowner in Denver",
    rating: 4.5,
    text: "I needed to find a plumber urgently after a pipe burst in my basement. Through BrightPath, I was able to connect with a reliable professional who came out the same day."
  }
];

const Testimonials = () => {
  // Render stars based on rating
  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={`full-${i}`} className="text-yellow-500 fill-yellow-500" />);
    }
    
    if (hasHalfStar) {
      stars.push(<StarHalf key="half" className="text-yellow-500 fill-yellow-500" />);
    }
    
    return stars;
  };

  return (
    <section className="py-16 bg-primary/5">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="font-heading font-bold text-3xl md:text-4xl mb-4">What Our Users Say</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Hear from homeowners and contractors who have used BrightPath
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <div key={testimonial.id} className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
              <div className="flex items-center mb-4">
                {renderStars(testimonial.rating)}
              </div>
              <p className="text-gray-600 mb-6">"{testimonial.text}"</p>
              <div className="flex items-center">
                <div className="h-10 w-10 rounded-full bg-gray-200 mr-3 flex items-center justify-center">
                  <span className="text-gray-500 font-medium">
                    {testimonial.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div>
                  <p className="font-medium">{testimonial.name}</p>
                  <p className="text-sm text-gray-500">{testimonial.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
