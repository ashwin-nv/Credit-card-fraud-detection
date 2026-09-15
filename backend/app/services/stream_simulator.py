"""
Real-Time Transaction Stream Simulator.
Generates live streaming transactions under normal and fraud scenarios
(HIGH_AMOUNT, RAPID_TRANSACTIONS, DEVICE_CHANGE, COORDINATED_FRAUD)
for real-time dashboard monitoring and demonstration.
"""

import asyncio
import random
import datetime
import uuid
from typing import Dict, Any, Callable

class TransactionStreamSimulator:
    def __init__(self):
        self.is_running = False
        self.counter = 1000
        self.scenarios = ["NORMAL", "HIGH_AMOUNT", "RAPID_TRANSACTIONS", "DEVICE_CHANGE", "COORDINATED_FRAUD"]

    def generate_simulated_transaction(self, scenario: str = None) -> Dict[str, Any]:
        """Generates a realistic transaction dictionary according to selected scenario."""
        self.counter += 1
        txn_id = f"SIM_{self.counter:06d}"
        
        if not scenario:
            # 85% normal, 15% fraud scenarios
            scenario = random.choices(
                self.scenarios,
                weights=[0.85, 0.04, 0.04, 0.04, 0.03]
            )[0]
            
        customers = ["CUST_0010", "CUST_0042", "CUST_0088", "CUST_0105", "CUST_0320"]
        merchants = ["MERCH_9901", "MERCH_1204", "MERCH_8832", "MERCH_4402", "MERCH_0050"]
        devices = ["DEV_101", "DEV_202", "DEV_303", "DEV_999"]
        locations = ["New York", "London", "Tokyo", "Paris", "Sydney"]
        
        cust = random.choice(customers)
        merch = random.choice(merchants)
        dev = random.choice(devices)
        loc = random.choice(locations)
        now_str = datetime.datetime.utcnow().isoformat()
        
        if scenario == "NORMAL":
            amt = round(random.uniform(12.50, 180.00), 2)
            v_shift = 0.0
        elif scenario == "HIGH_AMOUNT":
            amt = round(random.uniform(2500.00, 8500.00), 2)
            v_shift = 2.5
        elif scenario == "RAPID_TRANSACTIONS":
            amt = round(random.uniform(150.00, 900.00), 2)
            v_shift = 3.0
        elif scenario == "DEVICE_CHANGE":
            amt = round(random.uniform(800.00, 3200.00), 2)
            dev = "DEV_UNKNOWN_99"
            v_shift = 2.0
        else: # COORDINATED_FRAUD
            amt = round(random.uniform(1200.00, 5000.00), 2)
            merch = "MERCH_SUSPICIOUS_007"
            dev = "DEV_SHARED_666"
            v_shift = 3.5

        txn = {
            "transaction_id": txn_id,
            "customer_id": cust,
            "merchant_id": merch,
            "amount": amt,
            "timestamp": now_str,
            "device_id": dev,
            "ip_address": f"192.168.{random.randint(1,10)}.{random.randint(1,254)}",
            "location": loc,
            "scenario": scenario
        }
        
        # Add V1..V10 feature shifts based on scenario
        for k in range(1, 11):
            txn[f"V{k}"] = round(random.gauss(v_shift, 1.0), 4)
            
        return txn

    async def start_stream(self, callback_func: Callable, interval_seconds: float = 2.0):
        """Asynchronously streams transactions into backend processing callback."""
        self.is_running = True
        while self.is_running:
            txn = self.generate_simulated_transaction()
            try:
                if asyncio.iscoroutinefunction(callback_func):
                    await callback_func(txn)
                else:
                    callback_func(txn)
            except Exception as e:
                print(f"Error in transaction stream callback: {e}")
            await asyncio.sleep(interval_seconds)

    def stop_stream(self):
        self.is_running = False

stream_simulator = TransactionStreamSimulator()
