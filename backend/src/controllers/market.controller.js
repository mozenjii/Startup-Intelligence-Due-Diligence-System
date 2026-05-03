const { topFundedInsustries, emergingSectors, geographicFundingTrends, fundingGrowthOverTime } = require('../queries/market.queries');
const { getPool } = require('../db/sql');


const getTopFundedIndustries = async (req, res) => {
    try {
        const pool = await getPool();
        const result = await pool.request().query(topFundedInsustries);
        res.json({
            data: result.recordset,
            message: "Top funded industries retrieved successfully"
        });
    }catch (error){
        console.error("Top funded industries error:", error);

        res.status(500).json({
            message: "Failed to fetch top funded industries",
        });
    }
}

const getEmergingSectors = async (req, res) => {
    try{
        const pool = await getPool();   
        const result = await pool.request().guery(emergingSectors);
        res.jason({
            data : result.recordset,
            message: "Emerging sectors retrieved successfully"
        });

    } catch (error){
        console.error("Emerging sectors error:", error);
        res.status(500).json({
            message: "Failed to fetch emerging sectors"
        });
    }
}


const getGeographicFundingTrends = async (req, res) => {
    try{
        const pool = await getPool();
        const result = await pool.request().query(geographicFundingTrends);
        res.json({
            data: result.recordset,
            message: "Geographic funding trends retrieved successfully"
        });
    } catch (error){
        console.error("Geographic funding trends error:", error);
        res.status(500).json({
            message: "Failed to fetch geographic funding trends"
        });
    } 
}

const getFundingGrowthOverTime = async (req, res) => {
    try{
        const pool = await getPool();
        const result = await pool.request().query(fundingGrowthOverTime);
        res.json({
            data: result.recordset,
            message: "Funding growth over time retrieved successfully"
        });
    } catch (error){
        console.error("Funding growth over time error:", error);
        res.status(500).json({
            message: "Failed to fetch funding growth over time"
        });
    }  
}


module.exports = { getTopFundedIndustries, getEmergingSectors, getGeographicFundingTrends, getFundingGrowthOverTime };