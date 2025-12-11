<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router' // Import useRouter
import useVuelidate from '@vuelidate/core'
import { required, email, minLength, helpers } from '@vuelidate/validators'

interface UserLogin {
  email: string
  password: string
}

const userLogin = ref<UserLogin>({
  email: '',
  password: '',
})

// Validation rules using Vuelidate
const rules = {
  userLogin: {
    email: {
      required: helpers.withMessage('Email is required', required),
      email: helpers.withMessage('Invalid email address', email),
    },
    password: {
      required: helpers.withMessage('Password is required', required),
      minLength: helpers.withMessage(
        'Password must be at least 6 characters long',
        minLength(6)
      ),
    },
  },
}

// Vuelidate instance
const v$ = useVuelidate(rules, { userLogin })

const errorMessage = ref('')
const router = useRouter() // Use router instance

const handleLogin = async () => {
  v$.value.$touch() // Touch all fields to trigger validation
  const isFormCorrect = await v$.value.$validate() // Validate the form
  if (!isFormCorrect) return
  try {
    const formData = new FormData()
    formData.append('email', userLogin.value.email)
    formData.append('password', userLogin.value.password)

    const response = await fetch('http://localhost:8000/api/login', {
      method: 'POST',
      body: formData,
    })

    // Handle successful login (e.g., store token, redirect, etc.)
    const data = await response.json()
    if (data.success) {
      localStorage.setItem('token', data.access_token)
      router.push('/dashboard') // Redirect to dashboard or home page
    } else {
      errorMessage.value = data.message
    }
  } catch (error) {
    errorMessage.value = error.message || 'An error occurred. Please try again.'
    console.error('Login error:', error)
  }
}
</script>

<template>
  <div class="container">
    <h3>Login</h3>
    <form @submit.prevent="handleLogin" novalidate>
      <div class="form-group">
        <label for="email">Email:</label>
        <input
          type="email"
          id="email"
          v-model="userLogin.email"
          placeholder="Enter your email"
          class="form-control"
        />
        <p v-for="error of v$.userLogin.email.$errors" :key="error.$message">
          <strong>{{ error.$message }}</strong>
        </p>
      </div>
      <div class="form-group">
        <label for="password">Password:</label>
        <input
          type="password"
          id="password"
          v-model="userLogin.password"
          placeholder="Enter your password"
          class="form-control"
        />
        <p v-for="error of v$.userLogin.password.$errors" :key="error.$message">
          <strong>{{ error.$message }}</strong>
        </p>
      </div>
      <button type="submit" class="btn btn-primary">Login</button>
      <RouterLink to="/register">Register</RouterLink>
      <div v-if="errorMessage" class="error">{{ errorMessage }}</div>
    </form>
  </div>
  
  

</template>

<style scoped>
.error {
  color: red !important; 
  margin-top: 10px;
}

.form-group {
  margin-bottom: 15px;
}
</style>