<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router' // Import useRouter
import useVuelidate from '@vuelidate/core'
import { required, email, minLength, sameAs, helpers } from '@vuelidate/validators'


interface UserRegister {
  name: string
  email: string
  password: string
  confirmPassword: string
}

const userRegister = ref<UserRegister>({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
})

// Validation rules using Vuelidate
const rules = {
  userRegister: {
    name: {
      required: helpers.withMessage('Name is required', required),
    },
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
const v$ = useVuelidate(rules, { userRegister })

const errorMessage = ref('')
const router = useRouter() // Use router instance

const handleRegister = async () => {
  v$.value.$touch() // Touch all fields to trigger validation
  const isFormCorrect = await v$.value.$validate() // Validate the form
  if (!isFormCorrect) return
  try {
    const formData = new FormData()
    formData.append('name', userRegister.value.name)
    formData.append('email', userRegister.value.email)
    formData.append('password', userRegister.value.password)

    const response = await fetch('http://localhost:8000/api/register', {
      method: 'POST',
      body: formData,
    })

    // Handle successful registration (e.g., store token, redirect, etc.)
    const data = await response.json()
    if (data.success) {
      localStorage.setItem('token', data.access_token)
      router.push('/dashboard') 
    } else {
      errorMessage.value = data.message
    }
  } catch (error) {
    errorMessage.value = error.message || 'An error occurred. Please try again.'
    console.error('Registration error:', error)
  }
}
</script>

<template>
  <div class="container">
    <h3>Register</h3>
    <form @submit.prevent="handleRegister" novalidate>
      <div class="form-group">
        <label for="name">Name:</label>
        <input
          type="text"
          id="name"
          v-model="userRegister.name"
          placeholder="Enter your name" 
          class="form-control"
        />
        <p v-for="error of v$.userRegister.name.$errors">
          <strong>{{ error.$message }}</strong>
        </p>
      </div>
      <div class="form-group">
        <label for="email">Email:</label>
        <input
          type="email"
          id="email"
          v-model="userRegister.email"
          placeholder="Enter your email"
           class="form-control"
        />
        <p v-for="error of v$.userRegister.email.$errors">
          <strong>{{ error.$message }}</strong>
        </p>
      </div>
      <div class="form-group">
        <label for="password">Password:</label>
        <input
          type="password"
          id="password"
          v-model="userRegister.password"
          placeholder="Enter your password"
           class="form-control"
        />
        <p v-for="error of v$.userRegister.password.$errors">
          <strong>{{ error.$message }}</strong>
        </p>
      </div>
      <div class="form-group">
        <label for="confirmPassword">Confirm Password:</label>
        <input
          type="password"
          id="confirmPassword"
          v-model="userRegister.confirmPassword"
          placeholder="Re-enter your password"
           class="form-control"
        />
        <!-- <p v-for="error of v$.userRegister.confirmPassword.$errors">
          <strong>{{ error.$message }}</strong>
        </p> -->
      </div>
      <button type="submit" class="btn btn-primary">Register</button>
      <RouterLink to="/login">login</RouterLink>
      <div v-if="errorMessage" class="error">{{ errorMessage }}</div>
    </form>
  </div>
</template>

<style scoped>
.error {
  color: red;
  margin-top: 10px;
}

.form-group {
  margin-bottom: 15px;
}
</style>
