import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";
import NotFound from "@/pages/not-found";

import Landing from "@/pages/Landing";
import Chat from "@/pages/Chat";
import Topics from "@/pages/Topics";
import TopicDetail from "@/pages/TopicDetail";
import RedFlags from "@/pages/RedFlags";
import Legislation from "@/pages/Legislation";
import Medications from "@/pages/Medications";
import Faqs from "@/pages/Faqs";
import Admin from "@/pages/Admin";
import PatientAssessment from "@/pages/PatientAssessment";
import MinisterNotification from "@/pages/MinisterNotification";
import Lookbook from "@/pages/Lookbook";

import "@/i18n/config"; // Initialize i18n

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      {/* Lookbook is rendered completely outside the app Layout — it is a decoy fashion page */}
      <Route path="/lookbook" component={Lookbook} />

      <Route>
        <Layout>
          <Switch>
            <Route path="/" component={Landing} />
            <Route path="/chat" component={Chat} />
            <Route path="/topics" component={Topics} />
            <Route path="/topics/:slug" component={TopicDetail} />
            <Route path="/redflags" component={RedFlags} />
            <Route path="/legislation" component={Legislation} />
            <Route path="/medications" component={Medications} />
            <Route path="/faqs" component={Faqs} />
            <Route path="/admin" component={Admin} />
            <Route path="/assessment" component={PatientAssessment} />
            <Route path="/notification" component={MinisterNotification} />
            <Route component={NotFound} />
          </Switch>
        </Layout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
