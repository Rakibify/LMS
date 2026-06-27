import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import SeoHead from '@/components/SeoHead';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Mail, Lock, User, Eye, EyeOff, Loader2, Key } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { pixel } from '@/lib/pixel';

const Auth = () => {
  const { t, lang } = useLanguage();
  const { signUp, signIn, user, resetPassword } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  // Redirect if already logged in
  if (user) {
    navigate('/my-account', { replace: true });
    return null;
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email) {
      toast.error(lang === 'bn' ? 'দয়া করে ইমেইল দিন' : 'Please enter your email');
      return;
    }
    setLoading(true);
    try {
      const { error } = await resetPassword(form.email);
      if (error) {
        toast.error(error.message);
      } else {
        toast.success(lang === 'bn' ? 'পাসওয়ার্ড রিসেট লিংক ইমেইলে পাঠানো হয়েছে!' : 'Password reset link sent to email!');
        setIsForgotPassword(false);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast.error(lang === 'bn' ? 'ইমেইল ও পাসওয়ার্ড দিন' : 'Email and password required');
      return;
    }
    if (form.password.length < 6) {
      toast.error(lang === 'bn' ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে' : 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        const { error } = await signIn(form.email, form.password);
        if (error) {
          toast.error(error.message === 'Invalid login credentials' ? (lang === 'bn' ? 'ইমেইল বা পাসওয়ার্ড ভুল' : 'Invalid email or password') : error.message);
        } else {
          toast.success(lang === 'bn' ? 'সফলভাবে লগইন হয়েছে!' : 'Logged in successfully!');
          navigate('/my-account');
        }
      } else {
        if (!form.name.trim()) {
          toast.error(lang === 'bn' ? 'নাম দিন' : 'Name is required');
          setLoading(false);
          return;
        }
        const { error } = await signUp(form.email, form.password, form.name);
        if (error) {
          toast.error(error.message);
        } else {
          pixel.completeRegistration({ content_name: form.name });
          toast.success(lang === 'bn' ? 'অ্যাকাউন্ট তৈরি হয়েছে! লগইন হচ্ছে...' : 'Account created! Logging in...');
          navigate('/my-account');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="rounded-2xl bg-card border border-border/30 p-8 shadow-xl">
            <div className="text-center mb-8">
              <div className="w-14 h-14 rounded-2xl gradient-bg flex items-center justify-center mx-auto mb-4">
                {isForgotPassword ? <Key className="w-7 h-7 text-primary-foreground" /> : <User className="w-7 h-7 text-primary-foreground" />}
              </div>
              <h1 className="text-2xl font-bold text-foreground">
                {isForgotPassword ? (lang === 'bn' ? 'পাসওয়ার্ড রিসেট করুন' : 'Reset Password') : isLogin ? t('auth.login') : t('auth.register')}
              </h1>
            </div>

            {isForgotPassword ? (
              <form className="space-y-4" onSubmit={handleResetPassword}>
                <p className="text-sm text-muted-foreground text-center mb-4">
                  {lang === 'bn' ? 'আপনার ইমেইল ঠিকানা দিন। আমরা পাসওয়ার্ড পরিবর্তন করার লিংক পাঠিয়ে দিবো।' : 'Enter your email address and we will send you a password reset link.'}
                </p>
                <div className="space-y-2">
                  <Label htmlFor="reset-email" className="text-foreground">{t('auth.email')}</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input id="reset-email" type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder={t('auth.email')} className="pl-10 bg-secondary border-border/50" />
                  </div>
                </div>
                <Button type="submit" disabled={loading} className="w-full gradient-bg text-primary-foreground border-0 h-11 glow">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  {lang === 'bn' ? 'রিসেট লিংক পাঠান' : 'Send Reset Link'}
                </Button>
                <div className="text-center mt-4">
                  <button type="button" onClick={() => setIsForgotPassword(false)} className="text-sm text-primary hover:underline">
                    {lang === 'bn' ? 'লগইন পেজে ফিরে যান' : 'Back to login'}
                  </button>
                </div>
              </form>
            ) : (
              <form className="space-y-4" onSubmit={handleSubmit}>
                {!isLogin && (
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-foreground">{t('auth.name')}</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input id="name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder={t('auth.name')} className="pl-10 bg-secondary border-border/50" />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-foreground">{t('auth.email')}</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input id="email" type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder={t('auth.email')} className="pl-10 bg-secondary border-border/50" />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label htmlFor="password" className="text-foreground">{t('auth.password')}</Label>
                    {isLogin && (
                      <button type="button" onClick={() => setIsForgotPassword(true)} className="text-xs text-primary hover:underline">
                        {lang === 'bn' ? 'পাসওয়ার্ড ভুলে গেছেন?' : 'Forgot password?'}
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={form.password}
                      onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                      placeholder={t('auth.password')}
                      className="pl-10 pr-10 bg-secondary border-border/50"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <Button type="submit" disabled={loading} className="w-full gradient-bg text-primary-foreground border-0 h-11 glow">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  {isLogin ? t('auth.login') : t('auth.register')}
                </Button>
              </form>
            )}

            {!isForgotPassword && (
              <div className="mt-6 text-center text-sm text-muted-foreground">
                {isLogin ? t('auth.noAccount') : t('auth.hasAccount')}{' '}
                <button onClick={() => setIsLogin(!isLogin)} className="text-primary hover:underline font-medium">
                  {isLogin ? t('auth.register') : t('auth.login')}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </MainLayout>
  );
};

export default Auth;
