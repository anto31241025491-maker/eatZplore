import { useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { Screen, Restaurant } from './types';

// Components
import { SplashScreen, LoginScreen, SignUpScreen } from './components/auth/AuthScreens';
import { OnboardingRegion, OnboardingRole, OnboardingPrefs } from './components/onboarding/OnboardingFlow';
import { HomeScreen } from './components/home/Home';
import { RestaurantDetail } from './components/restaurants/RestaurantDetail';
import { ExploreFeed, EatMatchScreen } from './components/explore/Explore';
import { ProfileScreen } from './components/profile/Profile';
import { BottomNav, FABBottomSheet } from './components/navigation/Navigation';
import { RewardBannerPopup, LuckyWheelScreen, DailyRewardModal } from './components/rewards/RewardModals';
import { FUTChatPanel } from './components/ai/FUTAssistant';
import { ReviewForm, SuccessReviewOverlay } from './components/reviews/ReviewForm';
import { ReviewListScreen } from './components/reviews/ReviewList';
import { ReviewerProfilePopup } from './components/profile/ReviewerProfile';
import { SearchDiscovery } from './components/explore/SearchDiscovery';
import { MapView } from './components/map/MapView';

import { RestaurantListScreen } from './components/restaurants/RestaurantList';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('SPLASH');
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFABMenu, setShowFABMenu] = useState(false);
  const [showRewardBanner, setShowRewardBanner] = useState(false);
  const [showLuckyWheel, setShowLuckyWheel] = useState(false);
  const [showFUTAssistant, setShowFUTAssistant] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);
  const [showDailyReward, setShowDailyReward] = useState(false);
  const [showReviewerProfile, setShowReviewerProfile] = useState(false);
  const [showSearchDiscovery, setShowSearchDiscovery] = useState(false);
  const [hasShownDailyReward, setHasShownDailyReward] = useState(false);
  const [prevScreen, setPrevScreen] = useState<Screen | null>(null);

  useEffect(() => {
    if (currentScreen !== prevScreen) {
      // Logic to show daily reward only once after onboarding
      if (currentScreen === 'HOME' && prevScreen === 'ONBOARDING_PREFS' && !hasShownDailyReward) {
        const timer = setTimeout(() => {
          setShowDailyReward(true);
          setHasShownDailyReward(true);
        }, 1500);
        return () => clearTimeout(timer);
      }
      setPrevScreen(currentScreen);
    }
  }, [currentScreen, prevScreen, hasShownDailyReward]);

  useEffect(() => {
    if (currentScreen === 'SPLASH') {
      const timer = setTimeout(() => setCurrentScreen('LOGIN'), 2500);
      return () => clearTimeout(timer);
    }
  }, [currentScreen]);

  useEffect(() => {
    (window as any).onViewAllReviews = () => {
      setCurrentScreen('REVIEW_LIST');
    };
    return () => {
      delete (window as any).onViewAllReviews;
    };
  }, []);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'SPLASH': return <SplashScreen />;
      case 'LOGIN': return <LoginScreen onLogin={() => setCurrentScreen('ONBOARDING_REGION')} onSignUp={() => setCurrentScreen('SIGNUP')} />;
      case 'SIGNUP': return <SignUpScreen onBack={() => setCurrentScreen('LOGIN')} onSignUp={() => setCurrentScreen('ONBOARDING_REGION')} />;
      case 'ONBOARDING_REGION': return <OnboardingRegion onNext={() => setCurrentScreen('ONBOARDING_ROLE')} />;
      case 'ONBOARDING_ROLE': return <OnboardingRole onNext={() => setCurrentScreen('ONBOARDING_PREFS')} />;
      case 'ONBOARDING_PREFS': return <OnboardingPrefs onNext={() => setCurrentScreen('HOME')} />;
      case 'HOME': return (
        <HomeScreen 
          onSelectRestaurant={(r) => { setSelectedRestaurant(r); setCurrentScreen('RESTAURANT_DETAIL'); }} 
          onOpenFUT={() => setShowFUTAssistant(true)} 
          onSearch={() => setShowSearchDiscovery(true)}
          onOpenMap={() => setCurrentScreen('MAP')}
        />
      );
      case 'RESTAURANT_LIST': return (
        <RestaurantListScreen 
          query={searchQuery}
          onBack={() => setCurrentScreen('HOME')}
          onSelect={(r) => { setSelectedRestaurant(r); setCurrentScreen('RESTAURANT_DETAIL'); }}
        />
      );
      case 'RESTAURANT_DETAIL': return (
        <RestaurantDetail 
          restaurant={selectedRestaurant!} 
          onBack={() => setCurrentScreen('HOME')} 
          onReview={() => setShowReviewForm(true)} 
          onViewAllReviews={() => setCurrentScreen('REVIEW_LIST')}
        />
      );
      case 'REVIEW_LIST': return (
        <ReviewListScreen
          restaurant={selectedRestaurant!}
          onBack={() => setCurrentScreen('RESTAURANT_DETAIL')}
          onOpenProfile={() => setShowReviewerProfile(true)}
        />
      );
      case 'EXPLORE_FEED': return <ExploreFeed onSwitch={() => setCurrentScreen('EXPLORE_MATCH')} />;
      case 'EXPLORE_MATCH': return <EatMatchScreen onSwitch={() => setCurrentScreen('EXPLORE_FEED')} />;
      case 'PROFILE': return <ProfileScreen onShowRewards={() => setShowLuckyWheel(true)} />;
      case 'MAP': return (
        <MapView 
          onBack={() => setCurrentScreen('HOME')} 
          onSelectRestaurant={(r) => { 
            setSelectedRestaurant(r); 
            setCurrentScreen('RESTAURANT_DETAIL'); 
          }} 
        />
      );
      default: return <HomeScreen onSelectRestaurant={() => {}} onOpenFUT={() => {}} onSearch={() => {}} onOpenMap={() => setCurrentScreen('MAP')} />;
    }
  };

  const showNav = ['HOME', 'EXPLORE_FEED', 'EXPLORE_MATCH', 'PROFILE'].includes(currentScreen);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <AnimatePresence mode="wait">
        {renderScreen()}
      </AnimatePresence>

        {/* Global Overlays */}
        <AnimatePresence>
          {showDailyReward && (
            <DailyRewardModal onClose={() => setShowDailyReward(false)} />
          )}
          {showFABMenu && (
            <FABBottomSheet onClose={() => setShowFABMenu(false)} onNavigate={setCurrentScreen} />
          )}
          {showRewardBanner && (
            <RewardBannerPopup onClose={() => setShowRewardBanner(false)} onGoToHub={() => { setShowRewardBanner(false); setShowLuckyWheel(true); }} />
          )}
          {showLuckyWheel && (
            <LuckyWheelScreen onBack={() => setShowLuckyWheel(false)} />
          )}
          {showFUTAssistant && (
            <FUTChatPanel onClose={() => setShowFUTAssistant(false)} />
          )}
          {showReviewForm && (
            <ReviewForm 
              restaurantName={selectedRestaurant?.name || 'Quán ăn'} 
              onClose={() => setShowReviewForm(false)} 
              onSuccess={() => { setShowReviewForm(false); setShowSuccessOverlay(true); }} 
            />
          )}
          {showSuccessOverlay && (
            <SuccessReviewOverlay 
              onClose={() => setShowSuccessOverlay(false)} 
              onShowRewards={() => { setShowSuccessOverlay(false); setShowLuckyWheel(true); }}
            />
          )}
          {showReviewerProfile && (
            <ReviewerProfilePopup onClose={() => setShowReviewerProfile(false)} />
          )}

          {showSearchDiscovery && (
            <SearchDiscovery 
              onBack={() => setShowSearchDiscovery(false)}
              onSelectResult={() => {
                setShowSearchDiscovery(false);
                setCurrentScreen('RESTAURANT_LIST');
              }}
            />
          )}
        </AnimatePresence>

        {showNav && (
          <BottomNav currentScreen={currentScreen} onNavigate={setCurrentScreen} onShowFAB={() => setShowFABMenu(true)} />
        )}
    </div>
  );
}
