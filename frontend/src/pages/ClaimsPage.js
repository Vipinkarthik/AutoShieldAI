import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { claimApi } from "../services/api";

const ClaimsPage = () => {
  const [claims, setClaims] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const load = async () => {
    const { data } = await claimApi.getClaims();
    setClaims(data.claims || []);
    setTransactions(data.transactions || []);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <Navbar />
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-4">
          <h2 className="font-display text-xl mb-3">Claims History</h2>
          <div className="space-y-2 max-h-[420px] overflow-auto">
            {claims.map((claim) => (
              <div key={claim._id} className="bg-white/5 rounded-xl p-3 text-sm">
                <p className="font-semibold">{claim.disruption_type} in {claim.zone}</p>
                <p>Status: {claim.status}</p>
                <p>Loss Amount: Rs {claim.loss_amount}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-2xl p-4">
          <h2 className="font-display text-xl mb-3">Payout Transactions</h2>
          <div className="space-y-2 max-h-[420px] overflow-auto">
            {transactions.map((tx) => (
              <div key={tx._id} className="bg-white/5 rounded-xl p-3 text-sm">
                <p className="font-semibold">Amount: Rs {tx.amount}</p>
                <p>Status: {tx.status}</p>
                <p>Method: {tx.method}</p>
                <p>Ref: {tx.reference}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mt-4">
        <div className="glass rounded-2xl p-4 text-sm">
          <h3 className="font-display text-base mb-2">Claim Lifecycle</h3>
          <p>1. Disruption detected</p>
          <p>2. Eligibility + zone check</p>
          <p>3. Fraud screening</p>
          <p>4. Payout execution</p>
        </div>
        <div className="glass rounded-2xl p-4 text-sm">
          <h3 className="font-display text-base mb-2">Status Meanings</h3>
          <p><strong>pending:</strong> Awaiting checks</p>
          <p><strong>approved:</strong> Eligible for payout</p>
          <p><strong>paid:</strong> Transaction successful</p>
          <p><strong>rejected:</strong> Failed eligibility/fraud check</p>
        </div>
        <div className="glass rounded-2xl p-4 text-sm">
          <h3 className="font-display text-base mb-2">Optimization Tips</h3>
          <p>Keep current zone updated each shift.</p>
          <p>Maintain consistent active status.</p>
          <p>Avoid abnormal claim frequency spikes.</p>
        </div>
      </div>
    </div>
  );
};

export default ClaimsPage;
