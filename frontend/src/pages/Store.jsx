import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Coins, Check, ShoppingBag } from 'lucide-react';
import { storeService } from '../services/storeService';
import { useAuth } from '../hooks/useAuth';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import PageSkeleton from '../components/ui/PageSkeleton.jsx';

const TYPE_LABELS = {
  theme: 'Theme',
  keyboardSkin: 'Keyboard Skin',
  tileSkin: 'Tile Skin',
  animation: 'Animation',
  avatarFrame: 'Avatar Frame',
  profileBorder: 'Profile Border',
  victoryEffect: 'Victory Effect',
};

export default function Store() {
  const { user, updateUserLocally } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(null);

  const load = () => storeService.list().then(setItems).finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handlePurchase = async (item) => {
    setPurchasing(item.key);
    try {
      const data = await storeService.purchase(item.key);
      updateUserLocally({ coins: data.user.coins, inventory: data.user.inventory });
      toast.success(`${item.name} purchased!`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Purchase failed');
    } finally {
      setPurchasing(null);
    }
  };

  if (loading) return <PageSkeleton />;

  const grouped = items.reduce((acc, item) => {
    acc[item.type] = acc[item.type] || [];
    acc[item.type].push(item);
    return acc;
  }, {});

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Store</h1>
          <p className="text-ink/60">Spend coins on cosmetics.</p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-ink/5 px-4 py-2 font-mono font-bold text-ink">
          <Coins size={18} className="text-accent" /> {user?.coins ?? 0}
        </div>
      </div>

      {Object.keys(grouped).length === 0 && (
        <p className="text-ink/60">The store is empty right now - check back soon.</p>
      )}

      {Object.entries(grouped).map(([type, typeItems]) => (
        <div key={type} className="mb-10">
          <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-semibold text-ink">
            <ShoppingBag size={18} /> {TYPE_LABELS[type] || type}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {typeItems.map((item) => (
              <Card key={item.key} className="flex flex-col p-5">
                <div className={`mb-3 h-16 rounded-xl ${item.previewClass || 'bg-ink/10'}`} />
                <h3 className="font-display font-semibold text-ink">{item.name}</h3>
                <p className="mb-4 flex-1 text-sm text-ink/60">{item.description}</p>
                <div className="flex items-center justify-between">
                  <Badge tone="accent">
                    <Coins size={12} className="mr-1 inline" /> {item.price}
                  </Badge>
                  {item.owned ? (
                    <Badge tone="correct"><Check size={12} className="mr-1 inline" /> Owned</Badge>
                  ) : (
                    <Button
                      size="sm"
                      loading={purchasing === item.key}
                      disabled={(user?.coins ?? 0) < item.price}
                      onClick={() => handlePurchase(item)}
                    >
                      Buy
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
