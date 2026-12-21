import { useEffect, useState } from 'react';
import { Loader2, Megaphone, Save } from 'lucide-react';
import { fetchSiteBanner, SiteBannerRow, updateSiteBanner } from '../../lib/householdApi';

interface BannerAdminProps {
  onError: (message: string) => void;
  onStatus: (message: string) => void;
}

export function BannerAdmin({ onError, onStatus }: BannerAdminProps) {
  const [banner, setBanner] = useState<SiteBannerRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSiteBanner().then((row) => {
      setBanner(row);
      setLoading(false);
    });
  }, []);

  const handleSave = async () => {
    if (!banner) return;
    setSaving(true);
    const { error } = await updateSiteBanner({
      enabled: banner.enabled,
      message_en: banner.message_en,
      message_es: banner.message_es,
      link_url: banner.link_url,
      link_label: banner.link_label,
    });
    setSaving(false);
    if (error) {
      onError(error);
      return;
    }
    onStatus('Announcement banner updated.');
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-palm" />
      </div>
    );
  }

  if (!banner) {
    return (
      <p className="rounded-2xl border border-sand-dark bg-white p-8 text-center text-sm text-stone">
        Banner row missing from database.
      </p>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSave();
      }}
      className="max-w-2xl rounded-2xl border border-sand-dark bg-white p-6"
    >
      <h2 className="flex items-center gap-2 font-serif text-2xl text-palm">
        <Megaphone className="h-5 w-5 text-gold" />
        Top Announcement Banner
      </h2>
      <p className="mt-1 text-sm text-stone">
        Shown at the very top of every page. Use it for travel reminders and deadlines.
      </p>

      <div className="mt-5 space-y-4">
        <label className="flex items-center gap-2 text-sm text-stone">
          <input
            type="checkbox"
            checked={banner.enabled}
            onChange={(e) => setBanner({ ...banner, enabled: e.target.checked })}
            className="h-4 w-4 accent-palm"
          />
          Show banner on the site
        </label>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm">
            Message (English) *
          </label>
          <textarea
            rows={2}
            required
            value={banner.message_en}
            onChange={(e) => setBanner({ ...banner, message_en: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm">
            Mensaje (Español)
          </label>
          <textarea
            rows={2}
            value={banner.message_es}
            onChange={(e) => setBanner({ ...banner, message_es: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm">
              Link URL (optional)
            </label>
            <input
              type="url"
              value={banner.link_url ?? ''}
              onChange={(e) =>
                setBanner({ ...banner, link_url: e.target.value || null })
              }
              placeholder="https://..."
              className="mt-1.5 w-full rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.16em] text-palm">
              Link Label (optional)
            </label>
            <input
              type="text"
              value={banner.link_label ?? ''}
              onChange={(e) =>
                setBanner({ ...banner, link_label: e.target.value || null })
              }
              placeholder="Book flights"
              className="mt-1.5 w-full rounded-xl border border-sand-dark px-3.5 py-2.5 text-sm outline-none focus:border-palm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-palm px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-palm-light disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          Save Banner
        </button>
      </div>
    </form>
  );
}
