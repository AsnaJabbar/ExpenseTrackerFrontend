import { createRouter, createWebHistory } from 'vue-router';
import RegisterView from '../views/RegisterView.vue';
import LoginView from '@/views/LoginView.vue';
import DashboardView from '@/views/DashboardView.vue';
import AddexpenseView from '@/views/AddexpenseView.vue';
import CategoryView from '@/views/CategoryView.vue';
import EditexpenseView from '@/views/EditexpenseView.vue';
import BarChart from '@/views/BarChart.vue';
import Bytekat from '../views/Bytekat.vue';
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login',
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
      meta: { guestOnly: true }, // Only accessible when not logged in
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { guestOnly: true }, // Only accessible when not logged in
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: DashboardView,
      meta: { requiresAuth: true }, // Requires authentication
    },
    {
      path: '/barchart',
      name: 'barchart',
      component: BarChart,
      meta: { requiresAuth: true },// Only accessible when not logged in  
    },
    {
      path: '/Addexpense',
      name: 'AddexpenseView',
      component: AddexpenseView,
      meta: { requiresAuth: true }, // Requires authentication
    },
    {
      path: '/editexpense/:id',
      name: 'EditexpenseView',
      component: EditexpenseView,
      meta: { requiresAuth: true }, // Requires authentication
    },
    {
      path: '/category',
      name: 'CategoryView',
      component: CategoryView,
      meta: { requiresAuth: true }, // Requires authentication
    },
    {
      path: '/bytekat',
      name: 'Bytekat',
      component: Bytekat
    }
  ],
});

// Navigation Guard
router.beforeEach((to, from, next) => {
  const isAuthenticated = !!localStorage.getItem('token'); // Check if user is logged in

  if (to.meta.requiresAuth && !isAuthenticated) {
    // Redirect to login if the route requires authentication and the user is not authenticated
    next({ name: 'login' });
  } else if (to.meta.guestOnly && isAuthenticated) {
    // Redirect to dashboard if the user is authenticated and trying to access guest-only routes
    next({ name: 'dashboard' });
  } else {
    next(); // Proceed to the route
  }
});

export default router;
