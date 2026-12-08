import cron from "cron";
import https from "https";

const url = "https://expense-tracker-u4pl.onrender.com";

const job = new cron.CronJob("*/14 * * * *", function(){
    https.get(url, (res) => {
        if(res.statusCode === 200) {
            console.log("Cron job executed successfully.");
        } else {
            console.log(`Cron job failed with status code: ${res.statusCode}`);
        }
    }).on("error", (err) => {
        console.error("Error executing cron job:", err);
    });
});

export default job;