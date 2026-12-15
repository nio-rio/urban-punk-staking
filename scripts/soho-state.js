const { ethers } = require('ethers');

const RPC = 'https://ethereum-rpc.publicnode.com';
const SOHO = '0xD6Fd077A7fBEfd67127B2CaD7F37e235Db6Ef752';
const STAKING = '0xa358865C0ee106309F02279313925549d227bc52';
const UPO = '0x3bf0d09463f3ab326eb213f653325896a8c2cba4';

const sohoAbi = ['function totalSupply() view returns (uint256)', 'function balanceOf(address) view returns (uint256)', 'function owner() view returns (address)', 'function MAX_SUPPLY() view returns (uint256)'];
const stakingAbi = ['function totalStaked() view returns (uint256)', 'function rewardPerTokenPerDay() view returns (uint256)'];
const upoAbi = ['function totalSupply() view returns (uint256)'];

(async () => {
  const p = new ethers.JsonRpcProvider(RPC);
  const soho = new ethers.Contract(SOHO, sohoAbi, p);
  const staking = new ethers.Contract(STAKING, stakingAbi, p);
  const upo = new ethers.Contract(UPO, upoAbi, p);

  const [supply, pool, owner, max, totalStaked, rate, nftTotal] = await Promise.all([
    soho.totalSupply(), soho.balanceOf(STAKING), soho.owner(), soho.MAX_SUPPLY(),
    staking.totalStaked(), staking.rewardPerTokenPerDay(), upo.totalSupply(),
  ]);

  const f = (v) => ethers.formatEther(v);
  console.log('SOHO owner:            ', owner);
  console.log('SOHO total supply:     ', f(supply), ' SOHO');
  console.log('SOHO max supply:       ', f(max), ' SOHO');
  console.log('SOHO remaining mintable:', f(max - supply), ' SOHO');
  console.log('Staking pool balance:  ', f(pool), ' SOHO');
  console.log('Staking totalStaked:   ', totalStaked.toString(), ' NFTs');
  console.log('Reward rate:           ', f(rate), ' SOHO/NFT/day');
  console.log('UPO total supply:      ', nftTotal.toString(), ' NFTs');

  const burnPerDay = totalStaked * rate;
  const runwayDays = pool > 0n ? pool / burnPerDay : 0n;
  const runwayYears = Number(runwayDays) / 365;
  console.log('\nBurn rate:             ', f(burnPerDay), ' SOHO/day');
  console.log('Pool runway:           ', Number(runwayDays).toFixed(0), ' days (~', runwayYears.toFixed(1), ' years)');
  console.log('\nFull-50M runway at current load:', (Number(max) / Number(burnPerDay)).toFixed(0), 'days (~', (Number(max)/Number(burnPerDay)/365).toFixed(1), 'years)');
  console.log('Full-50M runway at FULL staking (all', nftTotal.toString(), 'NFTs):', (Number(max) / (Number(nftTotal)*Number(rate))).toFixed(0), 'days (~', (Number(max)/(Number(nftTotal)*Number(rate))/365).toFixed(1), 'years)');
})().catch(e => { console.error('ERR:', e.shortMessage || e.message); process.exit(1); });
