import { Shield, Lock, BarChart3, Users, ChevronRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/Footer';
import { useNavigate } from 'react-router-dom';

const benefits = [
  {
    icon: Lock,
    title: 'Secure Authentication',
    description: 'Verified voter identity using Fayda National ID ensures one person, one vote.',
  },
  {
    icon: Shield,
    title: 'Transparent Process',
    description: 'Every vote is recorded securely with full auditability and transparency.',
  },
  {
    icon: BarChart3,
    title: 'Efficient Results',
    description: 'Real-time vote counting eliminates delays and reduces human error.',
  },
  {
    icon: Users,
    title: 'Accessible to All',
    description: 'Simple, mobile-friendly interface accessible to all Ethiopian citizens.',
  },
];

const features = [
  'Identity verification via Fayda ID',
  'End-to-end encrypted voting',
  'Real-time result tracking',
  'Mobile responsive design',
  'Accessibility compliant',
  'Multi-language support',
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Ethiopian stripe at top */}
      <div className="ethiopia-stripe" />
      
      {/* Hero Section */}
      <section className="hero-gradient relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        
        <div className="container mx-auto px-4 py-20 md:py-32 relative">
          <div className="max-w-3xl mx-auto text-center animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-foreground/10 backdrop-blur-sm mb-6">
              <Shield className="h-4 w-4 text-primary-foreground" />
              <span className="text-sm font-medium text-primary-foreground">Powered by Fayda National ID</span>
            </div>
            
            <h1 className="font-display text-4xl md:text-6xl font-bold text-primary-foreground mb-6 leading-tight">
              A Secure Digital Voting Platform for 
              <span className="block text-gold">Ethiopia</span>
            </h1>
            
            <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
              Experience transparent, secure, and efficient elections. 
              Your vote matters, and we protect it with the highest security standards.
            </p>
            
            <Button 
              variant="hero" 
              size="xl" 
              onClick={() => navigate('/login')}
              className="bg-gold text-primary-foreground hover:bg-gold/90 shadow-lg shadow-gold/30 border-2 border-gold-foreground/20"
            >
              <Lock className="h-5 w-5" />
              Login with Fayda ID
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </div>
        
        {/* Wave decoration */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="hsl(var(--background))"/>
          </svg>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 animate-slide-up">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
              Why Choose Digital Voting?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Our platform combines cutting-edge security with user-friendly design 
              to deliver a voting experience that's both trustworthy and accessible.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => (
              <div 
                key={benefit.title}
                className="group p-6 rounded-xl bg-card border border-border shadow-card hover:shadow-card-hover transition-all duration-300 animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="p-3 rounded-lg bg-primary/10 w-fit mb-4 group-hover:bg-primary/20 transition-colors">
                  <benefit.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-display font-semibold text-lg text-foreground mb-2">
                  {benefit.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Checklist */}
      <section className="py-20 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
                Built for Trust
              </h2>
              <p className="text-muted-foreground">
                Every feature designed with security and accessibility in mind.
              </p>
            </div>
            
            <div className="grid sm:grid-cols-2 gap-4">
              {features.map((feature, index) => (
                <div 
                  key={feature}
                  className="flex items-center gap-3 p-4 rounded-lg bg-card border border-border animate-slide-up"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <CheckCircle2 className="h-5 w-5 text-accent shrink-0" />
                  <span className="text-foreground font-medium">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center p-8 md:p-12 rounded-2xl hero-gradient relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />
            
            <div className="relative">
              <Shield className="h-12 w-12 text-primary-foreground mx-auto mb-4" />
              <h2 className="font-display text-2xl md:text-3xl font-bold text-primary-foreground mb-4">
                Ready to Vote?
              </h2>
              <p className="text-primary-foreground/80 mb-6">
                Login securely with your Fayda National ID to participate in the election.
              </p>
              <Button 
                size="lg" 
                onClick={() => navigate('/login')}
                className="bg-primary-foreground text-primary hover:bg-primary-foreground/90"
              >
                <Lock className="h-4 w-4" />
                Login with Fayda ID
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
