const express = require('express');
const router = express.Router();
// 실제 데이터베이스 모델(예: Vault)을 가져와야 합니다.
// const Vault = require('../models/Vault'); 

// 1. 생성 대기 중인 금고 목록 조회
router.get('/pending-vaults', async (req, res) => {
  try {
    // DB에서 아직 승인되지 않은 금고 목록을 가져옴
    const pendingVaults = await Vault.find({ status: 'PENDING_APPROVAL' }); 
    res.json(pendingVaults);
  } catch (err) {
    res.status(500).json({ message: "데이터 로드 실패" });
  }
});

// 2. 금고 생성 수락
router.post('/approve-vault/:id', async (req, res) => {
  try {
    const vaultId = req.params.id;
    await Vault.findByIdAndUpdate(vaultId, { 
      status: 'READY', 
      state: 0, 
      isApproved: true 
    });
    res.json({ message: "금고 생성이 수락되었습니다." });
  } catch (err) {
    res.status(500).json({ message: "수락 실패" });
  }
});

// 3. Unlock 요청 목록 조회 (서류 검증 단계)
router.get('/unlock-requests', async (req, res) => {
  try {
    const requests = await Vault.find({ state: 1 }); 
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: "요청 로드 실패" });
  }
});

// 4. Unlock 서류 확인 및 최종 승인 (3단계 전환)
router.post('/approve-unlock/:id', async (req, res) => {
  try {
    const vaultId = req.params.id;
    await Vault.findByIdAndUpdate(vaultId, { 
      status: 'UNLOCK_READY', 
      state: 3 
    });
    res.json({ message: "Unlock 승인이 완료되었습니다." });
  } catch (err) {
    res.status(500).json({ message: "승인 실패" });
  }
});

module.exports = router;