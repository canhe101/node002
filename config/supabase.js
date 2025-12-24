// Supabase配置文件
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// 获取Supabase URL和密钥
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

// 创建Supabase客户端
const supabase = createClient(supabaseUrl, supabaseKey);

module.exports = supabase;