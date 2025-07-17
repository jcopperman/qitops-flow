import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_ACTIVEPIECES_API_URL || 'http://localhost:8080';

class AuthService {
  private token: string | null = null;

  constructor() {
    this.token = localStorage.getItem('qaflow_token');
    this.setupAxiosInterceptors();
  }

  private setupAxiosInterceptors() {
    // Request interceptor to add auth header
    axios.interceptors.request.use(
      (config) => {
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle auth errors
    axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          this.logout();
        }
        return Promise.reject(error);
      }
    );
  }

  async login(email: string, password: string) {
    try {
      // Authenticate with Activepieces
      const response = await axios.post(`${API_BASE_URL}/api/v1/authentication/sign-in`, {
        email,
        password,
      });

      if (response.status === 200 && response.data.token) {
        this.token = response.data.token;
        localStorage.setItem('qaflow_token', this.token!);

        return {
          success: true,
          user: {
            email,
            id: response.data.id,
            firstName: response.data.firstName,
            lastName: response.data.lastName,
          },
        };
      } else {
        return {
          success: false,
          error: 'Invalid credentials',
        };
      }
    } catch (error: any) {
      console.error('Login error:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Login failed',
      };
    }
  }

  async logout() {
    this.token = null;
    localStorage.removeItem('qaflow_token');
  }

  async validateToken(): Promise<boolean> {
    if (!this.token) {
      return false;
    }

    try {
      const response = await axios.get(`${API_BASE_URL}/api/v1/users/me`, {
        headers: {
          Authorization: `Bearer ${this.token}`,
        },
      });
      return response.status === 200;
    } catch (error) {
      console.error('Token validation failed:', error);
      return false;
    }
  }

  async getCurrentUser() {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/v1/users/me`, {
        headers: {
          Authorization: `Bearer ${this.token}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Get current user failed:', error);
      return null;
    }
  }

  getToken(): string | null {
    return this.token;
  }
}

export const authService = new AuthService();
