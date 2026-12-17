import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import Services from './pages/Services.jsx';
import Works from './pages/Works.jsx';
import Rules from './pages/Rules.jsx';
import Calculator from './pages/Calculator.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import MyOrders from './pages/MyOrders.jsx';
import NewOrder from './pages/NewOrder.jsx';
import OrderDetails from './pages/OrderDetails.jsx';
import MasterOrders from './pages/MasterOrders.jsx';
import ManageServices from './pages/ManageServices.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* публічні сторінки */}
        <Route index element={<Home />} />
        <Route path="services" element={<Services />} />
        <Route path="works" element={<Works />} />
        <Route path="rules" element={<Rules />} />
        <Route path="calculator" element={<Calculator />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />

        {/* авторизовані користувачі */}
        <Route element={<ProtectedRoute />}>
          <Route path="orders" element={<MyOrders />} />
          <Route path="orders/new" element={<NewOrder />} />
          <Route path="orders/:id" element={<OrderDetails />} />
        </Route>

        {/* лише майстер */}
        <Route element={<ProtectedRoute role="master" />}>
          <Route path="master" element={<MasterOrders />} />
          <Route path="master/services" element={<ManageServices />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
