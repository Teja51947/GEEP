
import React from 'react';
import { Link } from 'react-router-dom';

const FeatureCard: React.FC<{ icon: string; title: string; description: string }> = ({ icon, title, description }) => (
    <div className="bg-white p-6 rounded-lg shadow-lg text-center transform hover:scale-105 transition-transform duration-300">
        <div className="text-5xl mb-4">{icon}</div>
        <h3 className="text-xl font-bold text-gray-dark mb-2">{title}</h3>
        <p className="text-gray-600">{description}</p>
    </div>
);


const LandingPage: React.FC = () => {
  return (
    <div className="text-gray-dark">
      {/* Hero Section */}
      <section className="text-center py-20 bg-green-light rounded-lg">
        <h1 className="text-5xl font-extrabold text-green-primary mb-4">Welcome to GreenVerse!</h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">Making environmental education fun, interactive, and impactful for students at Centurion University.</p>
        <Link to="/signup" className="bg-yellow-accent text-gray-dark font-bold py-3 px-8 rounded-full text-lg hover:bg-yellow-500 transition-colors duration-300">
          Get Started Now
        </Link>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <h2 className="text-4xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
                icon="🎯"
                title="Complete Challenges"
                description="Take on real-world eco-tasks, from waste segregation to planting trees, and make a tangible difference."
            />
            <FeatureCard 
                icon="🏆"
                title="Earn Points & Badges"
                description="Get rewarded for your efforts! Earn eco-points for each task and unlock cool badges as you level up."
            />
            <FeatureCard 
                icon="📈"
                title="Climb the Leaderboard"
                description="Compete with friends and other schools. See who can become the ultimate Planet Hero!"
            />
        </div>
      </section>

      {/* CTA Section */}
       <section className="text-center py-16 bg-white rounded-lg shadow-md">
        <h2 className="text-3xl font-bold mb-4">Ready to Join the Green Revolution?</h2>
        <p className="text-lg text-gray-600 mb-6">Become a part of a community that cares for our planet.</p>
        <Link to="/signup" className="bg-green-primary text-white font-bold py-3 px-8 rounded-full text-lg hover:bg-green-secondary transition-colors duration-300">
          Sign Up for Free
        </Link>
      </section>
    </div>
  );
};

export default LandingPage;