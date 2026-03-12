import neo4j from 'neo4j-driver';

let driver;

export const connectNeo4j = () => {
  const uri = process.env.NEO4J_URI || 'bolt://localhost:7687';
  const user = process.env.NEO4J_USER || 'neo4j';
  const password = process.env.NEO4J_PASSWORD || 'password';
  
  driver = neo4j.driver(uri, neo4j.auth.basic(user, password), {
    maxConnectionPoolSize: 50,
    connectionTimeout: 30000
  });
  
  return driver;
};

export const getDriver = () => {
  if (!driver) throw new Error('Neo4j not connected');
  return driver;
};

export const closeNeo4j = async () => {
  if (driver) await driver.close();
};