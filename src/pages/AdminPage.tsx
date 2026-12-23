import { useCallback, useEffect, useState } from 'react';
import { ClipboardList, Database, Lock, MessageSquare, PackageCheck, RefreshCw, ShieldAlert } from 'lucide-react';
import { ReviewManagement } from '../components/Admin/ReviewManagement';
import { Button } from '../components/Button';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { SITE_CONFIG } from '../data/siteConfig';
import { useAuth } from '../hooks/useAuth';
import { listRecentAuditLogs, type AuditLogEntry } from '../services/firestoreAuditService';
import {
  adjustInventoryQuantity,
  listInventoryRecords,
  seedInitialCatalogAndInventory,
  type InventoryItemRecord,
} from '../services/firestoreCatalogService';
import {
  listAllOrdersForAdmin,
  updateOrderStatusAsAdmin,
  type PersistedOrderRecord,
} from '../services/firestoreOrderService';
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_LABELS,
  type OrderLifecycleStatus,
  type OrderPaymentStatus,
} from '../services/phase6Validation';
import { formatPrice } from '../utils/catalog';
import { getAccountPath } from '../utils/router';
import { applyPageSeo } from '../utils/seo';

interface AdminPageProps {
  onNavigateHome: (hash?: string) => void;
  onNavigateAccount: () => void;
}

type AdminTab = 'inventory' | 'orders' | 'reviews' | 'audit';

const PAYMENT_STATUS_OPTIONS: readonly OrderPaymentStatus[] = [
  'pending-gateway',
  'cod-confirmed',
  'verified',
  'refunded',
];

export function AdminPage({ onNavigateHome, onNavigateAccount }: AdminPageProps) {
  const { authReady, user, isAdmin, authLoading, authError, signInWithGoogle } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('inventory');
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [inventory, setInventory] = useState<InventoryItemRecord[]>([]);
  const [orders, setOrders] = useState<PersistedOrderRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  // Draft edits for inventory and order updates
  const [stockDrafts, setStockDrafts] = useState<Record<string, { qty: string; reason: string }>>({});
  const [orderDrafts, setOrderDrafts] = useState<
    Record<string, { orderStatus: OrderLifecycleStatus; paymentStatus: OrderPaymentStatus; note: string }>
  >({});
  const [savingKey, setSavingKey] = useState<string | null>(null);

  useEffect(() => {
    applyPageSeo({
      title: `Atelier Administration — ${SITE_CONFIG.brandName}`,
      description: 'Protected inventory, order fulfillment, and audit log dashboard for Shree Radheshyam administrators.',
      canonicalUrl: `${window.location.origin}/admin`,
      ogType: 'website',
      jsonLd: null,
    });
  }, []);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [invList, orderList, logList] = await Promise.all([
        listInventoryRecords(),
        listAllOrdersForAdmin(),
        listRecentAuditLogs(30),
      ]);
      setInventory(invList);
      setOrders(orderList);
      setAuditLogs(logList);

      const nextStockDrafts: Record<string, { qty: string; reason: string }> = {};
      for (const rec of invList) {
        nextStockDrafts[rec.variantKey] = {
          qty: String(rec.availableQuantity),
          reason: '',
        };
      }
      setStockDrafts(nextStockDrafts);

      const nextOrderDrafts: Record<
        string,
        { orderStatus: OrderLifecycleStatus; paymentStatus: OrderPaymentStatus; note: string }
      > = {};
      for (const ord of orderList) {
        nextOrderDrafts[ord.orderId] = {
          orderStatus: ord.orderStatus,
          paymentStatus: ord.paymentStatus,
          note: ord.deliveryNote,
        };
      }
      setOrderDrafts(nextOrderDrafts);
    } catch (error) {
      console.error('Admin data load failed:', error);
      setStatusMessage('Unable to load all admin records. Please verify your permissions and refresh.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady || !user || !isAdmin) return;
    void loadAdminData();
  }, [authReady, user, isAdmin, loadAdminData]);

  const handleSeedCatalog = async () => {
    if (!user) return;
    setSeeding(true);
    setStatusMessage(null);
    try {
      const res = await seedInitialCatalogAndInventory({
        uid: user.uid,
        email: user.email ?? '',
      });
      await loadAdminData();
      setStatusMessage(
        `Catalog synced: created ${res.createdProducts} product records and ${res.createdInventory} inventory records.`,
      );
    } catch (error) {
      console.error('Catalog seed failed:', error);
      setStatusMessage('Could not seed catalog records. Please try again.');
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveStock = async (rec: InventoryItemRecord) => {
    if (!user) return;
    const draft = stockDrafts[rec.variantKey];
    if (!draft) return;
    const parsedQty = Number.parseInt(draft.qty, 10);
    if (!Number.isFinite(parsedQty) || parsedQty < 0) {
      setStatusMessage('Please enter a valid non-negative stock quantity.');
      return;
    }

    setSavingKey(rec.variantKey);
    setStatusMessage(null);
    try {
      await adjustInventoryQuantity({
        variantKey: rec.variantKey,
        productId: rec.productId,
        availableQuantity: parsedQty,
        lowStockThreshold: rec.lowStockThreshold,
        reason: draft.reason.trim() || 'Manual atelier stock adjustment',
        actor: { uid: user.uid, email: user.email ?? '' },
      });
      await loadAdminData();
      setStatusMessage(`Updated stock for ${rec.productName} to ${parsedQty} units.`);
    } catch {
      setStatusMessage(`Could not update stock for ${rec.productName}.`);
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveOrder = async (ord: PersistedOrderRecord) => {
    if (!user) return;
    const draft = orderDrafts[ord.orderId];
    if (!draft) return;

    setSavingKey(ord.orderId);
    setStatusMessage(null);
    try {
      await updateOrderStatusAsAdmin({
        orderId: ord.orderId,
        orderNumber: ord.orderNumber,
        orderStatus: draft.orderStatus,
        paymentStatus: draft.paymentStatus,
        deliveryNote: draft.note,
        actor: { uid: user.uid, email: user.email ?? '' },
      });
      await loadAdminData();
      setStatusMessage(`Updated ${ord.orderNumber} to ${ORDER_STATUS_LABELS[draft.orderStatus]}.`);
    } catch {
      setStatusMessage(`Could not update order ${ord.orderNumber}.`);
    } finally {
      setSavingKey(null);
    }
  };

  if (!authReady) {
    return (
      <section className="w-full bg-[#FBF8F4] py-24 px-4 sm:px-6 lg:px-10 text-center text-sm text-[#78695D]">
        Verifying administrator credentials...
      </section>
    );
  }

  if (!user) {
    return (
      <section
        aria-labelledby="admin-signin-heading"
        data-testid="admin-auth-guard"
        className="w-full bg-[#FBF8F4] py-16 sm:py-24 px-4 sm:px-6 lg:px-10"
      >
        <div className="max-w-xl mx-auto border border-[#E6DCD1] bg-[#FBF8F4] p-8 sm:p-12 text-center space-y-6">
          <div className="mx-auto inline-flex items-center justify-center w-14 h-14 bg-[#F5EEE6] border border-[#C49A55]/50 text-[#C49A55]">
            <Lock size={22} strokeWidth={1.6} />
          </div>
          <div className="space-y-2.5">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C49A55]">
              ATELIER ADMINISTRATION
            </p>
            <h1
              id="admin-signin-heading"
              className="font-serif text-3xl sm:text-4xl font-normal text-[#292019]"
            >
              Administrator Sign-In Required.
            </h1>
            <p className="text-sm leading-relaxed text-[#78695D]">
              Sign in with an authorized store administrator Google account to manage inventory,
              order fulfillment, and operational audit logs.
            </p>
          </div>
          {authError && (
            <p role="alert" className="text-xs text-[#8C3B2B]">
              {authError}
            </p>
          )}
          <div className="flex flex-col items-center gap-3 pt-1">
            <GoogleSignInButton
              label="Sign in with Google"
              loading={authLoading}
              onClick={() => {
                void signInWithGoogle();
              }}
            />
            <button
              type="button"
              onClick={() => onNavigateHome()}
              className="text-xs uppercase tracking-[0.14em] text-[#78695D] hover:text-[#292019] cursor-pointer"
            >
              Return to Storefront
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section
        aria-labelledby="admin-denied-heading"
        data-testid="admin-access-denied"
        className="w-full bg-[#FBF8F4] py-16 sm:py-24 px-4 sm:px-6 lg:px-10"
      >
        <div className="max-w-xl mx-auto border border-[#E6DCD1] bg-[#FBF8F4] p-8 sm:p-12 text-center space-y-6">
          <div className="mx-auto inline-flex items-center justify-center w-14 h-14 bg-[#FDF4F2] border border-[#8C3B2B]/40 text-[#8C3B2B]">
            <ShieldAlert size={22} strokeWidth={1.6} />
          </div>
          <div className="space-y-2.5">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#8C3B2B]">
              ACCESS RESTRICTED
            </p>
            <h1
              id="admin-denied-heading"
              className="font-serif text-3xl font-normal text-[#292019]"
            >
              Administrator Privileges Required.
            </h1>
            <p className="text-sm leading-relaxed text-[#78695D]">
              Your account ({user.email}) is signed in as a customer and does not have permission
              to view or modify atelier administration records.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button
              href={getAccountPath()}
              variant="primary"
              size="md"
              onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
                event.preventDefault();
                onNavigateAccount();
              }}
            >
              Go to My Account
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => onNavigateHome()}
            >
              Return to Storefront
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const totalStockUnits = inventory.reduce((sum, item) => sum + item.availableQuantity, 0);
  const pendingOrdersCount = orders.filter(
    (ord) => ord.orderStatus === 'pending' || ord.orderStatus === 'confirmed',
  ).length;

  return (
    <section
      aria-labelledby="admin-dashboard-heading"
      className="w-full bg-[#FBF8F4] py-10 sm:py-16 px-4 sm:px-6 lg:px-10"
    >
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6DCD1] pb-6">
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C49A55]">
              ATELIER OPERATIONS
            </p>
            <h1
              id="admin-dashboard-heading"
              className="font-serif text-3xl sm:text-4xl font-normal text-[#292019]"
            >
              Inventory &amp; Order Management
            </h1>
            <p className="text-xs sm:text-sm text-[#78695D]">
              Signed in as verified administrator ({user.email})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="gap-1.5"
              disabled={loading}
              onClick={() => {
                void loadAdminData();
              }}
            >
              <RefreshCw size={14} strokeWidth={1.6} aria-hidden="true" />
              <span>Refresh</span>
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              className="gap-1.5"
              disabled={seeding}
              onClick={() => {
                void handleSeedCatalog();
              }}
            >
              <Database size={14} strokeWidth={1.6} aria-hidden="true" />
              <span>{seeding ? 'Syncing Catalog...' : 'Seed Catalog & Inventory'}</span>
            </Button>
          </div>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="border border-[#E6DCD1] bg-[#F5EEE6]/45 p-5">
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#78695D]">Tracked SKUs</p>
            <p className="mt-2 font-serif text-3xl tabular-nums text-[#292019]">
              {inventory.length}
            </p>
          </div>
          <div className="border border-[#E6DCD1] bg-[#F5EEE6]/45 p-5">
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#78695D]">Units on Hand</p>
            <p className="mt-2 font-serif text-3xl tabular-nums text-[#292019]">
              {totalStockUnits}
            </p>
          </div>
          <div className="border border-[#E6DCD1] bg-[#F5EEE6]/45 p-5">
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#78695D]">Total Orders</p>
            <p className="mt-2 font-serif text-3xl tabular-nums text-[#292019]">{orders.length}</p>
          </div>
          <div className="border border-[#E6DCD1] bg-[#F5EEE6]/45 p-5">
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#78695D]">
              Awaiting Dispatch
            </p>
            <p className="mt-2 font-serif text-3xl tabular-nums text-[#292019]">
              {pendingOrdersCount}
            </p>
          </div>
        </div>

        {statusMessage && (
          <div
            role="status"
            className="bg-[#F5EEE6] border border-[#C49A55] px-4 py-3 text-xs sm:text-sm text-[#292019]"
          >
            {statusMessage}
          </div>
        )}

        {/* Admin Tabs */}
        <div role="tablist" aria-label="Admin sections" className="flex gap-6 sm:gap-8 border-b border-[#E6DCD1] overflow-x-auto">
          {(
            [
              { id: 'inventory', label: `Inventory (${inventory.length})`, icon: Database },
              { id: 'orders', label: `Orders (${orders.length})`, icon: PackageCheck },
              { id: 'reviews', label: 'Reviews & Moderation', icon: MessageSquare },
              { id: 'audit', label: `Audit Logs (${auditLogs.length})`, icon: ClipboardList },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 pb-3.5 text-xs sm:text-sm font-medium tracking-[0.06em] whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#292019] text-[#292019]'
                    : 'border-transparent text-[#78695D] hover:text-[#292019]'
                }`}
              >
                <Icon size={15} strokeWidth={1.6} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Inventory Panel */}
        {activeTab === 'inventory' && (
          <div className="space-y-4">
            {inventory.length === 0 ? (
              <div className="border border-[#E6DCD1] bg-[#F5EEE6]/40 p-8 text-center space-y-3">
                <p className="font-serif text-xl text-[#292019]">
                  No inventory records seeded yet.
                </p>
                <p className="text-xs sm:text-sm text-[#78695D] max-w-md mx-auto">
                  Click &ldquo;Seed Catalog &amp; Inventory&rdquo; above to initialize the four
                  featured crystal necklaces and their live stock counts in the database.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E6DCD1] border border-[#E6DCD1]">
                {inventory.map((rec) => {
                  const draft = stockDrafts[rec.variantKey] ?? {
                    qty: String(rec.availableQuantity),
                    reason: '',
                  };
                  return (
                    <div
                      key={rec.variantKey}
                      className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#FBF8F4]"
                    >
                      <div className="space-y-1">
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[#C49A55]">
                          {rec.sku}
                        </p>
                        <p className="font-serif text-lg text-[#292019]">{rec.productName}</p>
                        <p className="text-xs text-[#78695D]">
                          Current stock:{' '}
                          <span className="font-medium text-[#292019]">{rec.availableQuantity}</span>
                          {rec.lastAdjustmentReason ? ` · ${rec.lastAdjustmentReason}` : ''}
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <label className="sr-only" htmlFor={`stock-qty-${rec.variantKey}`}>
                          Available stock for {rec.productName}
                        </label>
                        <input
                          id={`stock-qty-${rec.variantKey}`}
                          type="number"
                          min={0}
                          max={10000}
                          value={draft.qty}
                          onChange={(e) =>
                            setStockDrafts((prev) => ({
                              ...prev,
                              [rec.variantKey]: { ...draft, qty: e.target.value },
                            }))
                          }
                          className="w-full sm:w-24 min-h-[42px] bg-[#FBF8F4] border border-[#E6DCD1] px-3 text-sm tabular-nums text-[#292019] focus:border-[#C49A55] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={draft.reason}
                          onChange={(e) =>
                            setStockDrafts((prev) => ({
                              ...prev,
                              [rec.variantKey]: { ...draft, reason: e.target.value },
                            }))
                          }
                          placeholder="Adjustment reason..."
                          maxLength={240}
                          className="w-full sm:w-56 min-h-[42px] bg-[#FBF8F4] border border-[#E6DCD1] px-3 text-xs text-[#292019] placeholder:text-[#78695D] focus:border-[#C49A55] focus:outline-none"
                        />
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          disabled={savingKey === rec.variantKey}
                          onClick={() => {
                            void handleSaveStock(rec);
                          }}
                        >
                          {savingKey === rec.variantKey ? 'Saving...' : 'Update Stock'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Orders Fulfillment Panel */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="border border-[#E6DCD1] bg-[#F5EEE6]/40 p-8 text-center">
                <p className="font-serif text-xl text-[#292019]">No customer orders yet.</p>
              </div>
            ) : (
              orders.map((ord) => {
                const draft = orderDrafts[ord.orderId] ?? {
                  orderStatus: ord.orderStatus,
                  paymentStatus: ord.paymentStatus,
                  note: ord.deliveryNote,
                };
                return (
                  <div
                    key={ord.orderId}
                    className="border border-[#E6DCD1] bg-[#FBF8F4] p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E6DCD1] pb-3.5">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#C49A55]">
                          {ord.orderNumber}
                        </p>
                        <p className="text-sm font-medium text-[#292019]">
                          {ord.contact.fullName} · {ord.contact.email}
                        </p>
                      </div>
                      <p className="font-serif text-xl tabular-nums text-[#292019]">
                        {formatPrice(ord.totalAmount, ord.currency)}
                      </p>
                    </div>

                    <p className="text-xs text-[#78695D]">
                      {ord.items.map((item) => `${item.productName} × ${item.quantity}`).join(' · ')}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <select
                        aria-label={`Order status for ${ord.orderNumber}`}
                        value={draft.orderStatus}
                        onChange={(e) =>
                          setOrderDrafts((prev) => ({
                            ...prev,
                            [ord.orderId]: {
                              ...draft,
                              orderStatus: e.target.value as OrderLifecycleStatus,
                            },
                          }))
                        }
                        className="min-h-[42px] bg-[#FBF8F4] border border-[#E6DCD1] px-3 text-xs text-[#292019] focus:border-[#C49A55] focus:outline-none"
                      >
                        {ORDER_STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {ORDER_STATUS_LABELS[status]}
                          </option>
                        ))}
                      </select>

                      <select
                        aria-label={`Payment status for ${ord.orderNumber}`}
                        value={draft.paymentStatus}
                        onChange={(e) =>
                          setOrderDrafts((prev) => ({
                            ...prev,
                            [ord.orderId]: {
                              ...draft,
                              paymentStatus: e.target.value as OrderPaymentStatus,
                            },
                          }))
                        }
                        className="min-h-[42px] bg-[#FBF8F4] border border-[#E6DCD1] px-3 text-xs text-[#292019] focus:border-[#C49A55] focus:outline-none"
                      >
                        {PAYMENT_STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {PAYMENT_STATUS_LABELS[status]}
                          </option>
                        ))}
                      </select>

                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={savingKey === ord.orderId}
                        onClick={() => {
                          void handleSaveOrder(ord);
                        }}
                      >
                        {savingKey === ord.orderId ? 'Updating...' : 'Save Fulfillment Status'}
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Customer Reviews Moderation & Analytics Panel */}
        {activeTab === 'reviews' && (
          <ReviewManagement
            actor={{
              uid: user.uid,
              email: user.email ?? '',
              displayName: user.displayName ?? 'Shree Radheshyam Atelier',
            }}
          />
        )}

        {/* Audit Logs Panel */}
        {activeTab === 'audit' && (
          <div className="border border-[#E6DCD1] divide-y divide-[#E6DCD1]">
            {auditLogs.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#78695D]">No audit events recorded yet.</p>
            ) : (
              auditLogs.map((log) => (
                <div key={log.id} className="p-4 bg-[#FBF8F4] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#292019]">
                      {log.action}{' '}
                      <span className="font-normal text-[#78695D]">
                        ({log.targetCollection}/{log.targetId})
                      </span>
                    </p>
                    <p className="text-xs text-[#78695D]">{log.summary}</p>
                  </div>
                  <div className="text-right text-[11px] text-[#78695D] shrink-0">
                    <p>{log.actorEmail}</p>
                    {log.createdAtIso && (
                      <p>
                        {new Intl.DateTimeFormat('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        }).format(new Date(log.createdAtIso))}
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </section>
  );
}
