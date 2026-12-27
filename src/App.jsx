import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import HowItWorks from './pages/HowItWorks.jsx'
import Help from './pages/Help.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Terms from './pages/Terms.jsx'
import Privacy from './pages/Privacy.jsx'
import Refunds from './pages/Refunds.jsx'
import Flights from './pages/Flights.jsx'
import FlightDetails from './pages/FlightDetails.jsx'
import Checkout from './pages/Checkout.jsx'
import Booked from './pages/Booked.jsx'
import { Trips, TripDetail, FindBooking } from './pages/Trips.jsx'
import { SignIn, SignUp, Verify, Forgot, Reset, Account } from './pages/Account.jsx'
import NotFound from './pages/NotFound.jsx'
import Maintenance from './pages/Maintenance.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="how-it-works" element={<HowItWorks />} />
        <Route path="help" element={<Help />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="terms" element={<Terms />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="refunds" element={<Refunds />} />
        <Route path="maintenance" element={<Maintenance />} />
        <Route path="flights" element={<Flights />} />
        <Route path="flights/details" element={<FlightDetails />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="booked" element={<Booked />} />
        <Route path="trips" element={<Trips />} />
        <Route path="trips/find" element={<FindBooking />} />
        <Route path="trips/:id" element={<TripDetail />} />
        <Route path="account" element={<Account />} />
        <Route path="account/sign-in" element={<SignIn />} />
        <Route path="account/sign-up" element={<SignUp />} />
        <Route path="account/verify" element={<Verify />} />
        <Route path="account/forgot" element={<Forgot />} />
        <Route path="account/reset" element={<Reset />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
