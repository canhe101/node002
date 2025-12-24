// Supabase数据库初始化脚本
// 该脚本定义了AI工具导航网站所需的表结构

const tableDefinitions = `
-- 用户表
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  email text UNIQUE NOT NULL,
  password text NOT NULL,
  username text UNIQUE NOT NULL,
  is_admin boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- 分类表
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text UNIQUE NOT NULL,
  description text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- 网站表
CREATE TABLE IF NOT EXISTS websites (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  image_url text,
  description text,
  jump_url text NOT NULL,
  category_id uuid REFERENCES categories(id),
  created_by uuid REFERENCES users(id),
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_websites_category ON websites(category_id);
CREATE INDEX IF NOT EXISTS idx_websites_created_by ON websites(created_by);
`;

console.log('Supabase表结构定义已准备好，您可以在Supabase控制台中执行上述SQL语句来创建表。');
console.log('\n表结构说明：');
console.log('1. users表：存储用户信息，包括管理员标识');
console.log('2. categories表：存储分类信息');
console.log('3. websites表：存储AI工具网站信息，包括标题、图片、简介、跳转URL等');
