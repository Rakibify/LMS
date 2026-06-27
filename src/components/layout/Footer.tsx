import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useGeneralSettings } from '@/hooks/useSiteSettings';
import { useFooterSettings } from '@/hooks/useFooterSettings';
import { Facebook, Send, Mail, Instagram, Youtube, MapPin, Globe } from 'lucide-react';

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
);

const Footer = () => {
  const { lang } = useLanguage();
  const { settings } = useGeneralSettings();
  const { footerSettings: fs } = useFooterSettings();
  const waNumber = fs.social_links?.whatsapp || settings.whatsapp_number || '';

  const socialLinks = [
    { url: fs.social_links.facebook, icon: <Facebook className="w-4 h-4" />, label: 'Facebook' },
    { url: waNumber ? `https://wa.me/${waNumber}` : '', icon: <WhatsAppIcon className="w-4 h-4" />, label: 'WhatsApp' },
    { url: fs.social_links.instagram, icon: <Instagram className="w-4 h-4" />, label: 'Instagram' },
    { url: fs.social_links.youtube, icon: <Youtube className="w-4 h-4" />, label: 'YouTube' },
    { url: fs.social_links.telegram, icon: <Send className="w-4 h-4" />, label: 'Telegram' },
    { url: (fs.social_links as any)?.tiktok, icon: <Globe className="w-4 h-4" />, label: 'TikTok' },
  ].filter(s => s.url);

  return (
    <footer className="border-t border-border/20 bg-background/80 backdrop-blur-xl relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[300px] h-[300px] bg-primary/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-[300px] h-[300px] bg-accent/10 rounded-full blur-[100px]" />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              {settings.logo_url ? (
                <img
                  src={settings.logo_url}
                  alt={settings.brand_name}
                  style={settings.brand_name ? { width: settings.logo_size || 36, height: settings.logo_size || 36 } : { height: 40, maxWidth: 160 }}
                  className="rounded-lg object-contain"
                />
              ) : (
                <div className="rounded-lg gradient-bg flex items-center justify-center" style={{ width: settings.logo_size || 36, height: settings.logo_size || 36 }}>
                  <span className="text-primary-foreground font-bold">{(settings.brand_name || 'W')[0]}</span>
                </div>
              )}
              <span className="font-bold text-foreground" style={{ fontSize: settings.brand_name_size || 18 }}>{settings.brand_name || ''}</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {lang === 'bn' ? fs.about_text_bn : fs.about_text_en}
            </p>
            {socialLinks.length > 0 && (
              <div className="flex gap-3 mt-6">
                {socialLinks.map((s, i) => (
                  <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-xl glass flex items-center justify-center text-muted-foreground hover:text-primary hover:-translate-y-1 hover:shadow-glow transition-all duration-300" title={s.label}>
                    {s.icon}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-foreground mb-6 text-lg">{lang === 'bn' ? 'দ্রুত লিংক' : 'Quick Links'}</h3>
            <ul className="space-y-3">
              {fs.quick_links.map((link, i) => (
                <li key={i}>
                  <Link to={link.path} className="text-sm font-medium text-muted-foreground hover:text-primary hover:translate-x-1 inline-block transition-all duration-300">
                    {lang === 'bn' ? link.label_bn : link.label_en}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-bold text-foreground mb-6 text-lg">{lang === 'bn' ? 'আইনি' : 'Legal'}</h3>
            <ul className="space-y-3">
              {fs.legal_links.map((link, i) => (
                <li key={i}>
                  <Link to={link.path} className="text-sm font-medium text-muted-foreground hover:text-primary hover:translate-x-1 inline-block transition-all duration-300">
                    {lang === 'bn' ? link.label_bn : link.label_en}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold text-foreground mb-6 text-lg">{lang === 'bn' ? 'যোগাযোগ' : 'Contact'}</h3>
            <ul className="space-y-4">
              {fs.contact_email && (
                <li className="flex items-center gap-3 text-sm font-medium text-muted-foreground">
                  <div className="w-8 h-8 rounded-full glass flex items-center justify-center text-primary"><Mail className="w-4 h-4 shrink-0" /></div>
                  <a href={`mailto:${fs.contact_email}`} className="hover:text-primary transition-colors">{fs.contact_email}</a>
                </li>
              )}
              {waNumber && (
                <li className="flex items-center gap-3 text-sm font-medium text-muted-foreground">
                  <div className="w-8 h-8 rounded-full glass flex items-center justify-center text-[#25D366]"><WhatsAppIcon className="w-4 h-4 shrink-0" /></div>
                  <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer" className="hover:text-[#25D366] transition-colors">
                    WhatsApp: +{waNumber.replace(/(\d{3})(\d{4})(\d+)/, '$1 $2-$3')}
                  </a>
                </li>
              )}
              {fs.contact_telegram && (
                <li className="flex items-center gap-3 text-sm font-medium text-muted-foreground">
                  <div className="w-8 h-8 rounded-full glass flex items-center justify-center text-[#0088cc]"><Send className="w-4 h-4 shrink-0" /></div>
                  Telegram: {fs.contact_telegram}
                </li>
              )}
              {(fs.contact_address_bn || fs.contact_address_en) && (
                <li className="flex items-start gap-3 text-sm font-medium text-muted-foreground">
                  <div className="w-8 h-8 rounded-full glass flex items-center justify-center text-orange-500 mt-0.5"><MapPin className="w-4 h-4 shrink-0" /></div>
                  <span className="flex-1">{lang === 'bn' ? fs.contact_address_bn : fs.contact_address_en}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-border/30 mt-12 pt-8 text-center space-y-2 relative z-10">
          <p className="text-xs sm:text-sm font-medium text-muted-foreground">
            {fs.copyright_text}
          </p>
          <p className="text-xs sm:text-sm font-medium text-muted-foreground flex items-center justify-center gap-1">
            Developed by{' '}
            <a href="https://rakzen.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-bold transition-all">
              RakZen
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
